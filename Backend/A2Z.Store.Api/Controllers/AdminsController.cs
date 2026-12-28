
using A2Z.Store.Api.Data;
using A2Z.Store.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace A2Z.Store.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AdminsController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IConfiguration _configuration;
        private readonly PasswordHasher<Admin> _passwordHasher;

        public AdminsController(
            AppDbContext context,
            IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
            _passwordHasher = new PasswordHasher<Admin>();
        }


        [HttpPost("create")]
        public async Task<IActionResult> CreateAdmin(AdminLoginRequest request)
        {
            var existingAdmin = await _context.Admins
                .FirstOrDefaultAsync(x => x.Email == request.Email);

            if (existingAdmin != null)
            {
                return BadRequest(new
                {
                    message = "Admin already exists."
                });
            }

            var admin = new Admin
            {
                FullName = "A2Z Administrator",
                Email = request.Email,
                IsActive = true
            };

            admin.PasswordHash = _passwordHasher.HashPassword(
                admin,
                request.Password
            );

            _context.Admins.Add(admin);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Admin account created successfully!",
                adminId = admin.AdminId,
                email = admin.Email
            });
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login(AdminLoginRequest request)
        {
            var admin = await _context.Admins
                .FirstOrDefaultAsync(x => x.Email == request.Email);

            if (admin == null || !admin.IsActive)
            {
                return Unauthorized(new
                {
                    message = "Invalid email or password."
                });
            }

            var result = _passwordHasher.VerifyHashedPassword(
                admin,
                admin.PasswordHash,
                request.Password
            );

            if (result == PasswordVerificationResult.Failed)
            {
                return Unauthorized(new
                {
                    message = "Invalid email or password."
                });
            }

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, admin.AdminId.ToString()),
                new Claim(ClaimTypes.Name, admin.FullName),
                new Claim(ClaimTypes.Email, admin.Email),
                new Claim(ClaimTypes.Role, "Admin")
            };

            var key = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]!)
            );

            var credentials = new SigningCredentials(
                key,
                SecurityAlgorithms.HmacSha256
            );

            var expiryMinutes = Convert.ToDouble(
                _configuration["Jwt:ExpiryMinutes"] ?? "60"
            );

            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"],
                audience: _configuration["Jwt:Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddMinutes(expiryMinutes),
                signingCredentials: credentials
            );

            return Ok(new
            {
                message = "Admin login successful!",
                token = new JwtSecurityTokenHandler().WriteToken(token),
                adminId = admin.AdminId,
                fullName = admin.FullName,
                email = admin.Email
            });
        }
    }
}
