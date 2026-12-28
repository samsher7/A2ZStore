
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using A2Z.Store.Api.Data;
using A2Z.Store.Api.Models;

namespace A2Z.Store.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CustomersController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IConfiguration _configuration;

        public CustomersController(
            AppDbContext context,
            IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
        }

        // =====================================
        // CUSTOMER REGISTRATION
        // POST: api/Customers/register
        // =====================================

        [HttpPost("register")]
        public async Task<IActionResult> Register(Customer customer)
        {
            var existingCustomer = await _context.Customers
                .AnyAsync(x =>
                    x.Email == customer.Email ||
                    x.Mobile == customer.Mobile);

            if (existingCustomer)
            {
                return BadRequest(new
                {
                    message = "Email or mobile already registered."
                });
            }

            if (string.IsNullOrWhiteSpace(customer.PasswordHash))
            {
                return BadRequest(new
                {
                    message = "Password is required."
                });
            }

            var passwordHasher = new PasswordHasher<Customer>();

            customer.PasswordHash = passwordHasher.HashPassword(
                customer,
                customer.PasswordHash
            );

            customer.CustomerId = 0;
            customer.CreatedAt = DateTime.Now;
            customer.IsActive = true;

            _context.Customers.Add(customer);

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Customer registered successfully!",
                customerId = customer.CustomerId
            });
        }

        // =====================================
        // CUSTOMER LOGIN + JWT TOKEN
        // POST: api/Customers/login
        // =====================================

        [HttpPost("login")]
        public async Task<IActionResult> Login(LoginRequest request)
        {
            var customer = await _context.Customers
                .FirstOrDefaultAsync(x => x.Email == request.Email);

            if (customer == null || !customer.IsActive)
            {
                return Unauthorized(new
                {
                    message = "Invalid email or password."
                });
            }

            var passwordHasher = new PasswordHasher<Customer>();

            var result = passwordHasher.VerifyHashedPassword(
                customer,
                customer.PasswordHash,
                request.Password
            );

            if (result == PasswordVerificationResult.Failed)
            {
                return Unauthorized(new
                {
                    message = "Invalid email or password."
                });
            }

            var key = _configuration["Jwt:Key"]
                ?? throw new InvalidOperationException("JWT Key missing.");

            var issuer = _configuration["Jwt:Issuer"];
            var audience = _configuration["Jwt:Audience"];

            var claims = new[]
            {
                new Claim(
                    ClaimTypes.NameIdentifier,
                    customer.CustomerId.ToString()
                ),
                new Claim(ClaimTypes.Name, customer.FullName),
                new Claim(ClaimTypes.Email, customer.Email),
                new Claim(ClaimTypes.Role, "Customer")
            };

            var securityKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(key)
            );

            var credentials = new SigningCredentials(
                securityKey,
                SecurityAlgorithms.HmacSha256
            );

            var expiryMinutes = Convert.ToDouble(
                _configuration["Jwt:ExpiryMinutes"]
            );

            var token = new JwtSecurityToken(
                issuer: issuer,
                audience: audience,
                claims: claims,
                expires: DateTime.UtcNow.AddMinutes(expiryMinutes),
                signingCredentials: credentials
            );

            var jwtToken = new JwtSecurityTokenHandler()
                .WriteToken(token);

            return Ok(new
            {
                message = "Login successful!",
                token = jwtToken,
                customerId = customer.CustomerId,
                fullName = customer.FullName,
                email = customer.Email
            });
        }

        // =====================================
        // CUSTOMER PROFILE
        // GET: api/Customers/me
        // =====================================

        [Authorize(Roles = "Customer")]
        [HttpGet("me")]
        public async Task<IActionResult> GetMyProfile()
        {
            var customerIdValue = User.FindFirstValue(
                ClaimTypes.NameIdentifier
            );

            if (!int.TryParse(customerIdValue, out int customerId))
            {
                return Unauthorized(new
                {
                    message = "Invalid customer token."
                });
            }

            var customer = await _context.Customers
                .Where(x =>
                    x.CustomerId == customerId &&
                    x.IsActive)
                .Select(x => new
                {
                    x.CustomerId,
                    x.FullName,
                    x.Email,
                    x.Mobile,
                    x.Address,
                    x.City,
                    x.State,
                    x.Pincode
                })
                .FirstOrDefaultAsync();

            if (customer == null)
            {
                return NotFound(new
                {
                    message = "Customer not found."
                });
            }

            return Ok(customer);
        }

        // =====================================
        // CHANGE CUSTOMER PASSWORD
        // POST: api/Customers/change-password
        // =====================================

        [Authorize(Roles = "Customer")]
        [HttpPost("change-password")]
        public async Task<IActionResult> ChangePassword(
            ChangePasswordRequest request)
        {
            var customerIdValue = User.FindFirstValue(
                ClaimTypes.NameIdentifier
            );

            if (!int.TryParse(customerIdValue, out int customerId))
            {
                return Unauthorized(new
                {
                    message = "Invalid customer token."
                });
            }

            var customer = await _context.Customers
                .FirstOrDefaultAsync(x =>
                    x.CustomerId == customerId &&
                    x.IsActive);

            if (customer == null)
            {
                return NotFound(new
                {
                    message = "Customer not found."
                });
            }

            if (string.IsNullOrWhiteSpace(request.NewPassword) ||
                request.NewPassword.Length < 8)
            {
                return BadRequest(new
                {
                    message = "New password must be at least 8 characters."
                });
            }

            if (request.NewPassword != request.ConfirmPassword)
            {
                return BadRequest(new
                {
                    message = "New password and confirm password do not match."
                });
            }

            var passwordHasher = new PasswordHasher<Customer>();

            var result = passwordHasher.VerifyHashedPassword(
                customer,
                customer.PasswordHash,
                request.CurrentPassword
            );

            if (result == PasswordVerificationResult.Failed)
            {
                return BadRequest(new
                {
                    message = "Current password is incorrect."
                });
            }

            customer.PasswordHash = passwordHasher.HashPassword(
                customer,
                request.NewPassword
            );

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Password changed successfully!"
            });
        }

        // =====================================
        // ADMIN: GET ALL CUSTOMERS
        // GET: api/Customers/admin/all
        // =====================================

        [Authorize(Roles = "Admin")]
        [HttpGet("admin/all")]
        public async Task<IActionResult> GetAllCustomers()
        {
            var customers = await _context.Customers
                .AsNoTracking()
                .OrderByDescending(x => x.CreatedAt)
                .Select(x => new
                {
                    x.CustomerId,
                    x.FullName,
                    x.Email,
                    x.Mobile,
                    x.Address,
                    x.City,
                    x.State,
                    x.Pincode,
                    x.IsActive,
                    x.CreatedAt
                })
                .ToListAsync();

            return Ok(customers);
        }
    }
}
