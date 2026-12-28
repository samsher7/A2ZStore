
using System.ComponentModel.DataAnnotations;

namespace A2Z.Store.Api.Models
{
    public class CreateOrderRequest
    {
        [Required]
        public string FullName { get; set; } = string.Empty;

        [Required]
        public string Mobile { get; set; } = string.Empty;

        [Required]
        public string Address { get; set; } = string.Empty;

        public string? City { get; set; }
        public string? State { get; set; }
        public string? Pincode { get; set; }

        public string PaymentMethod { get; set; } = "COD";

        [Required]
        public List<CreateOrderItemRequest> Items { get; set; }
            = new List<CreateOrderItemRequest>();
    }

    public class CreateOrderItemRequest
    {
        [Range(1, int.MaxValue)]
        public int ProductId { get; set; }

        [Range(1, 1000)]
        public int Quantity { get; set; }
    }
}
