
using System.ComponentModel.DataAnnotations;

namespace A2Z.Store.Api.Models
{
    public class AdminLoginRequest
    {
        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        public string Password { get; set; } = string.Empty;
    }
}
