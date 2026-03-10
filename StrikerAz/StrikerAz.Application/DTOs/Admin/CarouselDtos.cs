using Microsoft.AspNetCore.Http;
using System.ComponentModel.DataAnnotations;

namespace StrikerAz.Application.DTOs.Admin
{
    public class CreateCarouselRequest
    {
        [Required] public string Title { get; set; } = string.Empty;
        public string? Description { get; set; }
        public int OrderIndex { get; set; }
        [Required] public IFormFile Image { get; set; } = null!;
    }

    public class UpdateCarouselRequest
    {
        [Required] public string Title { get; set; } = string.Empty;
        public string? Description { get; set; }
        public int OrderIndex { get; set; }
        public IFormFile? Image { get; set; } // Optional on update
    }

    public class CarouselItemResponse
    {
        public Guid Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string? Description { get; set; }
        public string ImageUrl { get; set; } = string.Empty;
        public int OrderIndex { get; set; }
    }
}
