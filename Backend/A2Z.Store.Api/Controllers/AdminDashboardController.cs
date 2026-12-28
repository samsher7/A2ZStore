
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using A2Z.Store.Api.Data;

namespace A2Z.Store.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin")]
    public class AdminDashboardController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AdminDashboardController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet("stats")]
        public async Task<IActionResult> GetStats()
        {
            var totalProducts = await _context.Products
                .CountAsync(p => p.IsActive);

            var totalOrders = await _context.Orders
                .CountAsync();

            var totalCustomers = await _context.Customers
                .CountAsync(c => c.IsActive);

            var totalRevenue = await _context.Orders
                .Where(o => o.Status != "Cancelled")
                .Select(o => (decimal?)o.TotalAmount)
                .SumAsync() ?? 0;

            return Ok(new
            {
                totalProducts,
                totalOrders,
                totalCustomers,
                totalRevenue
            });
        }
    }
}
