
using System.ComponentModel.DataAnnotations;

namespace A2Z.Store.Api.Models
{
    public class UpdateOrderStatusRequest
    {
        [Required]
        public string Status { get; set; } = string.Empty;
    }
}
