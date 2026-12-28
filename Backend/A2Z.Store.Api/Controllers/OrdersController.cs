
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using A2Z.Store.Api.Data;
using A2Z.Store.Api.Models;

namespace A2Z.Store.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class OrdersController : ControllerBase
    {
        private readonly AppDbContext _context;

        public OrdersController(AppDbContext context)
        {
            _context = context;
        }

        private int GetCustomerId()
        {
            var customerId = User.FindFirstValue(
                ClaimTypes.NameIdentifier
            );

            return int.TryParse(customerId, out int id) ? id : 0;
        }

        // GET: api/Orders - Admin only
        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetOrders()
        {
            var orders = await _context.Orders
                .Include(o => o.OrderItems)
                .OrderByDescending(o => o.OrderDate)
                .ToListAsync();

            return Ok(orders);
        }

        // GET: api/Orders/5 - Customer's own order
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetOrder(int id)
        {
            var customerId = GetCustomerId();

            var order = await _context.Orders
                .Include(o => o.OrderItems)
                .FirstOrDefaultAsync(o =>
                    o.OrderId == id &&
                    o.CustomerId == customerId);

            if (order == null)
                return NotFound(new { message = "Order not found." });

            return Ok(order);
        }

        // GET: api/Orders/my-orders
        [HttpGet("my-orders")]
        public async Task<IActionResult> GetMyOrders()
        {
            var customerId = GetCustomerId();

            var orders = await _context.Orders
                .Where(o => o.CustomerId == customerId)
                .Include(o => o.OrderItems)
                .OrderByDescending(o => o.OrderDate)
                .ToListAsync();

            return Ok(orders);
        }

        // GET: api/Orders/admin/5 - Admin order details
        [HttpGet("admin/{id:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAdminOrder(int id)
        {
            var order = await _context.Orders
                .Include(o => o.OrderItems)
                .FirstOrDefaultAsync(o => o.OrderId == id);

            if (order == null)
                return NotFound(new { message = "Order not found." });

            return Ok(order);
        }

        // PUT: api/Orders/5/status - Admin updates status
        [HttpPut("{id:int}/status")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateOrderStatus(
            int id,
            [FromBody] UpdateOrderStatusRequest request)
        {
            if (request == null ||
                string.IsNullOrWhiteSpace(request.Status))
            {
                return BadRequest(new
                {
                    message = "Order status is required."
                });
            }

            var allowedStatuses = new[]
            {
                "Pending",
                "Processing",
                "Shipped",
                "Delivered",
                "Cancelled"
            };

            var status = allowedStatuses.FirstOrDefault(s =>
                string.Equals(
                    s,
                    request.Status.Trim(),
                    StringComparison.OrdinalIgnoreCase
                )
            );

            if (status == null)
                return BadRequest(new { message = "Invalid order status." });

            await using var transaction =
                await _context.Database.BeginTransactionAsync();

            try
            {
                var order = await _context.Orders
                    .Include(o => o.OrderItems)
                    .FirstOrDefaultAsync(o => o.OrderId == id);

                if (order == null)
                {
                    await transaction.RollbackAsync();
                    return NotFound(new { message = "Order not found." });
                }

                if (order.Status == "Cancelled")
                {
                    await transaction.RollbackAsync();

                    return BadRequest(new
                    {
                        message = "Cancelled order cannot be updated again."
                    });
                }

                // Restore stock only when order is cancelled.
                if (status == "Cancelled")
                {
                    foreach (var item in order.OrderItems)
                    {
                        var restoredRows = await _context.Products
                            .Where(p => p.ProductId == item.ProductId)
                            .ExecuteUpdateAsync(setters => setters
                                .SetProperty(
                                    p => p.Stock,
                                    p => p.Stock + item.Quantity
                                ));

                        if (restoredRows == 0)
                        {
                            await transaction.RollbackAsync();

                            return BadRequest(new
                            {
                                message = $"Product ID {item.ProductId} not found. Stock could not be restored."
                            });
                        }
                    }
                }

                order.Status = status;

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                return Ok(new
                {
                    message = status == "Cancelled"
                        ? "Order cancelled and stock restored successfully!"
                        : "Order status updated successfully!",
                    orderId = order.OrderId,
                    status = order.Status
                });
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }

        // POST: api/Orders - Customer places order
        [HttpPost]
        public async Task<IActionResult> CreateOrder(
            [FromBody] CreateOrderRequest request)
        {
            var customerId = GetCustomerId();

            if (customerId <= 0)
                return Unauthorized(new
                {
                    message = "Invalid customer login."
                });

            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (request.Items == null || !request.Items.Any())
                return BadRequest(new
                {
                    message = "Order items are required."
                });

            if (string.IsNullOrWhiteSpace(request.FullName) ||
                string.IsNullOrWhiteSpace(request.Mobile) ||
                string.IsNullOrWhiteSpace(request.Address))
            {
                return BadRequest(new
                {
                    message = "Name, mobile and address are required."
                });
            }

            if (!string.Equals(
                request.PaymentMethod?.Trim(),
                "COD",
                StringComparison.OrdinalIgnoreCase))
            {
                return BadRequest(new
                {
                    message = "Currently only COD payment is supported."
                });
            }

            // Combine duplicate product IDs
            var requestedItems = request.Items
                .GroupBy(i => i.ProductId)
                .Select(g => new
                {
                    ProductId = g.Key,
                    Quantity = g.Sum(i => i.Quantity)
                })
                .ToList();

            if (requestedItems.Any(i =>
                i.ProductId <= 0 ||
                i.Quantity <= 0 ||
                i.Quantity > 1000))
            {
                return BadRequest(new
                {
                    message = "Invalid product or quantity."
                });
            }

            var customer = await _context.Customers
                .FirstOrDefaultAsync(c =>
                    c.CustomerId == customerId &&
                    c.IsActive);

            if (customer == null)
                return NotFound(new
                {
                    message = "Customer not found."
                });

            await using var transaction =
                await _context.Database.BeginTransactionAsync();

            try
            {
                var productIds = requestedItems
                    .Select(i => i.ProductId)
                    .ToList();

                var products = await _context.Products
                    .Where(p =>
                        productIds.Contains(p.ProductId) &&
                        p.IsActive)
                    .ToListAsync();

                if (products.Count != productIds.Count)
                {
                    await transaction.RollbackAsync();

                    return BadRequest(new
                    {
                        message = "One or more products are unavailable."
                    });
                }

                var orderItems = new List<OrderItem>();

                foreach (var item in requestedItems)
                {
                    var product = products.First(
                        p => p.ProductId == item.ProductId
                    );

                    // Atomically deduct available stock
                    var updatedRows = await _context.Products
                        .Where(p =>
                            p.ProductId == item.ProductId &&
                            p.IsActive &&
                            p.Stock >= item.Quantity)
                        .ExecuteUpdateAsync(setters => setters
                            .SetProperty(
                                p => p.Stock,
                                p => p.Stock - item.Quantity
                            ));

                    if (updatedRows == 0)
                    {
                        await transaction.RollbackAsync();

                        return BadRequest(new
                        {
                            message = $"Insufficient stock for {product.ProductName}."
                        });
                    }

                    orderItems.Add(new OrderItem
                    {
                        ProductId = product.ProductId,
                        ProductName = product.ProductName,
                        Quantity = item.Quantity,
                        UnitPrice = product.Price,
                        LineTotal = item.Quantity * product.Price
                    });
                }

                var order = new Order
                {
                    CustomerId = customer.CustomerId,
                    FullName = request.FullName.Trim(),
                    Mobile = request.Mobile.Trim(),
                    Address = request.Address.Trim(),
                    City = request.City,
                    State = request.State,
                    Pincode = request.Pincode,
                    PaymentMethod = "COD",
                    Status = "Pending",
                    OrderDate = DateTime.Now,
                    OrderItems = orderItems
                };

                order.TotalAmount = orderItems.Sum(
                    i => i.LineTotal
                );

                _context.Orders.Add(order);

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                return Ok(new
                {
                    message = "Order placed successfully!",
                    orderId = order.OrderId,
                    totalAmount = order.TotalAmount,
                    status = order.Status
                });
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }
    }
}
