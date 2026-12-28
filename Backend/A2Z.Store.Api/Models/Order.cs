using System.ComponentModel.DataAnnotations;

namespace A2Z.Store.Api.Models
{
    public class Order
    {
        public int OrderId { get; set; }

        [Required]
        public int CustomerId { get; set; }

        [Required]
        public string FullName { get; set; } = string.Empty;

        [Required]
        public string Mobile { get; set; } = string.Empty;

        [Required]
        public string Address { get; set; } = string.Empty;

        public string? City { get; set; }
        public string? State { get; set; }
        public string? Pincode { get; set; }

        public decimal TotalAmount { get; set; }

        public string PaymentMethod { get; set; } = "COD";

        public string Status { get; set; } = "Pending";

        public DateTime OrderDate { get; set; } = DateTime.Now;

        public ICollection<OrderItem> OrderItems { get; set; }
            = new List<OrderItem>();
    }
}