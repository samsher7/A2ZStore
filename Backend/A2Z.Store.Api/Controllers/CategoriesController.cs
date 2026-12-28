
using A2Z.Store.Api.Data;
using A2Z.Store.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace A2Z.Store.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CategoriesController : ControllerBase
    {
        private readonly AppDbContext _context;

        public CategoriesController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetCategories()
        {
            var categories = await _context.Categories
                .OrderBy(x => x.CreatedAt)
                .ToListAsync();

            return Ok(categories);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetCategory(int id)
        {
            var category = await _context.Categories.FindAsync(id);

            if (category == null)
                return NotFound(new { message = "Category not found" });

            return Ok(category);
        }

        [Authorize(Roles = "Admin")]
        [HttpPost]
        public async Task<IActionResult> AddCategory(Category category)
        {
            if (string.IsNullOrWhiteSpace(category.CategoryName))
                return BadRequest(new { message = "Category name is required." });

            category.CategoryId = 0;
            category.CategoryName = category.CategoryName.Trim();
            category.CreatedAt = DateTime.Now;
            category.IsActive = true;

            _context.Categories.Add(category);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Category added successfully",
                category
            });
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateCategory(
            int id,
            [FromBody] Category updatedCategory)
        {
            var category = await _context.Categories.FindAsync(id);

            if (category == null)
                return NotFound(new { message = "Category not found" });

            if (string.IsNullOrWhiteSpace(updatedCategory.CategoryName))
                return BadRequest(new { message = "Category name is required." });

            category.CategoryName = updatedCategory.CategoryName.Trim();
            category.Description = updatedCategory.Description;
            category.IsActive = updatedCategory.IsActive;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = category.IsActive
                    ? "Category activated successfully."
                    : "Category deactivated successfully.",
                category
            });
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteCategory(int id)
        {
            var category = await _context.Categories.FindAsync(id);

            if (category == null)
                return NotFound(new { message = "Category not found" });

            category.IsActive = false;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Category deactivated successfully" });
        }
    }
}
