using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StrikerAz.Application.DTOs.Admin;
using StrikerAz.Domain.Entities;

namespace StrikerAz.Controllers
{
    [ApiController]
    [Route("api/carousel")]
    [AllowAnonymous]
    public class CarouselController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public CarouselController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<List<CarouselItemResponse>>> GetActiveCarousels()
        {
            var items = await _context.CarouselItems
                .OrderBy(c => c.OrderIndex)
                .Select(c => new CarouselItemResponse
                {
                    Id = c.Id,
                    Title = c.Title,
                    Description = c.Description,
                    ImageUrl = c.ImageUrl,
                    OrderIndex = c.OrderIndex
                })
                .ToListAsync();

            return Ok(items);
        }
    }
}
