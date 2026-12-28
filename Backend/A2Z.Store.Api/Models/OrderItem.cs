
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace A2Z.Store.Api.Models
{
    public class OrderItem
    {
        public int OrderItemId { get; set; }

        [Required]
        public int OrderId { get; set; }

        public int ProductId { get; set; }

        [Required]
        public string ProductName { get; set; } = string.Empty;

        public int Quantity { get; set; }

        public decimal UnitPrice { get; set; }

        public decimal LineTotal { get; set; }

        [JsonIgnore]
        public Order? Order { get; set; }
    }
}
