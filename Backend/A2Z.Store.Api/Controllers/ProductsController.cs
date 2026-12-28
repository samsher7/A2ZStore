
using A2Z.Store.Api.Data;
using A2Z.Store.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;

namespace A2Z.Store.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ProductsController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IWebHostEnvironment _environment;

        public ProductsController(
            AppDbContext context,
            IWebHostEnvironment environment)
        {
            _context = context;
            _environment = environment;
        }

        // GET: api/Products
        [HttpGet]
        public async Task<IActionResult> GetProducts()
        {
            var products = await _context.Products
                .Include(p => p.Images)
                .Where(p => p.IsActive)
                .OrderByDescending(p => p.ProductId)
                .ToListAsync();

            return Ok(products);
        }

        // GET: api/Products/5
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetProduct(int id)
        {
            var product = await _context.Products
                .Include(p => p.Images)
                .FirstOrDefaultAsync(p => p.ProductId == id);

            if (product == null)
                return NotFound(new { message = "Product not found." });

            return Ok(product);
        }

        // POST: api/Products
        [Authorize(Roles = "Admin")]
        [HttpPost]
        public async Task<IActionResult> AddProduct(
            [FromForm] Product product,
            IFormFile? image,
            [FromForm] List<IFormFile>? images)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (product.Price <= 0 || product.Stock < 0)
                return BadRequest(new
                {
                    message = "Price must be greater than zero and stock cannot be negative."
                });

            if (product.OldPrice.HasValue &&
                product.OldPrice.Value <= product.Price)
                return BadRequest(new
                {
                    message = "Old Price must be greater than Selling Price."
                });

            var files = GetFiles(image, images);

            if (files.Count > 5)
                return BadRequest(new { message = "Maximum 5 images allowed." });

            product.CreatedAt = DateTime.Now;
            product.IsActive = true;

            _context.Products.Add(product);
            await _context.SaveChangesAsync();

            var savedUrls = new List<string>();

            foreach (var file in files)
            {
                var url = await SaveImage(file);

                if (url == null)
                {
                    foreach (var saved in savedUrls)
                        DeleteImage(saved);

                    _context.Products.Remove(product);
                    await _context.SaveChangesAsync();

                    return BadRequest(new
                    {
                        message = "Invalid image. Use JPG, PNG or WEBP up to 5 MB each."
                    });
                }

                savedUrls.Add(url);
            }

            if (savedUrls.Count > 0)
            {
                product.ImageUrl = savedUrls[0];

                foreach (var url in savedUrls)
                {
                    _context.ProductImages.Add(new ProductImage
                    {
                        ProductId = product.ProductId,
                        ImageUrl = url
                    });
                }

                await _context.SaveChangesAsync();
            }

            return Ok(new
            {
                message = "Product added successfully!",
                product
            });
        }

        // PUT: api/Products/5
        [Authorize(Roles = "Admin")]
        [HttpPut("{id:int}")]
        public async Task<IActionResult> UpdateProduct(
            int id,
            [FromForm] Product updatedProduct,
            IFormFile? image,
            [FromForm] List<IFormFile>? images)
        {
            var product = await _context.Products
                .Include(p => p.Images)
                .FirstOrDefaultAsync(p => p.ProductId == id);

            if (product == null)
                return NotFound(new { message = "Product not found." });

            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (updatedProduct.Price <= 0 || updatedProduct.Stock < 0)
                return BadRequest(new
                {
                    message = "Price must be greater than zero and stock cannot be negative."
                });

            if (updatedProduct.OldPrice.HasValue &&
                updatedProduct.OldPrice.Value <= updatedProduct.Price)
                return BadRequest(new
                {
                    message = "Old Price must be greater than Selling Price."
                });

            product.ProductName = updatedProduct.ProductName;
            product.Description = updatedProduct.Description;
            product.Price = updatedProduct.Price;
            product.OldPrice = updatedProduct.OldPrice;
            product.Stock = updatedProduct.Stock;
            product.Category = updatedProduct.Category;
            product.IsActive = updatedProduct.IsActive;

            var files = GetFiles(image, images);

            if (files.Count + product.Images.Count > 5)
                return BadRequest(new
                {
                    message = "Maximum 5 images allowed per product."
                });

            var savedUrls = new List<string>();

            foreach (var file in files)
            {
                var url = await SaveImage(file);

                if (url == null)
                {
                    foreach (var saved in savedUrls)
                        DeleteImage(saved);

                    return BadRequest(new
                    {
                        message = "Invalid image. Use JPG, PNG or WEBP up to 5 MB each."
                    });
                }

                savedUrls.Add(url);
            }

            foreach (var url in savedUrls)
            {
                _context.ProductImages.Add(new ProductImage
                {
                    ProductId = product.ProductId,
                    ImageUrl = url
                });
            }

            if (string.IsNullOrWhiteSpace(product.ImageUrl) &&
                savedUrls.Count > 0)
            {
                product.ImageUrl = savedUrls[0];
            }

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Product updated successfully!",
                product
            });
        }

        // DELETE: api/Products/5 (Soft delete)
        [Authorize(Roles = "Admin")]
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteProduct(int id)
        {
            var product = await _context.Products
                .FirstOrDefaultAsync(p => p.ProductId == id);

            if (product == null)
                return NotFound(new { message = "Product not found." });

            product.IsActive = false;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Product deleted successfully!" });
        }

        private List<IFormFile> GetFiles(
            IFormFile? image,
            List<IFormFile>? images)
        {
            var files = new List<IFormFile>();

            if (image != null)
                files.Add(image);

            if (images != null)
                files.AddRange(images.Where(x => x != null));

            return files;
        }

        private async Task<string?> SaveImage(IFormFile image)
        {
            if (image.Length == 0 || image.Length > 5 * 1024 * 1024)
                return null;

            var allowedTypes = new[]
            {
                "image/jpeg",
                "image/png",
                "image/webp"
            };

            var extension = Path.GetExtension(image.FileName)
                .ToLowerInvariant();

            if (!allowedTypes.Contains(image.ContentType) ||
                !new[] { ".jpg", ".jpeg", ".png", ".webp" }
                    .Contains(extension))
                return null;

            var root = _environment.WebRootPath ??
                Path.Combine(_environment.ContentRootPath, "wwwroot");

            var uploadPath = Path.Combine(
                root, "uploads", "products");

            Directory.CreateDirectory(uploadPath);

            var fileName = $"{Guid.NewGuid():N}{extension}";
            var filePath = Path.Combine(uploadPath, fileName);

            using var stream = new FileStream(filePath, FileMode.Create);
            await image.CopyToAsync(stream);

            return $"/uploads/products/{fileName}";
        }

        private void DeleteImage(string? imageUrl)
        {
            if (string.IsNullOrWhiteSpace(imageUrl))
                return;

            var fileName = Path.GetFileName(imageUrl);

            var root = _environment.WebRootPath ??
                Path.Combine(_environment.ContentRootPath, "wwwroot");

            var imagePath = Path.Combine(
                root, "uploads", "products", fileName);

            if (System.IO.File.Exists(imagePath))
                System.IO.File.Delete(imagePath);
        }
    }
}
