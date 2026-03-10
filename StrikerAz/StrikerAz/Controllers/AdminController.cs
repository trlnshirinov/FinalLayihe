using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using StrikerAz.Application.DTOs.Admin;
using StrikerAz.Application.Interfaces;
using StrikerAz.Domain.Entities;

namespace StrikerAz.Controllers
{
    [ApiController]
    [Route("api/admin")]
    [Authorize(Roles = "Admin")]
    public class AdminController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IUploadService _uploadService;

        public AdminController(ApplicationDbContext context, IUploadService uploadService)
        {
            _context = context;
            _uploadService = uploadService;
        }

        // ─── User Management ────────────────────────────────────────────────────────
        [HttpGet("users")]
        public async Task<ActionResult<List<UserAdminResponse>>> GetAllUsers()
        {
            var users = await _context.Users
                .OrderByDescending(u => u.CreatedAt)
                .Select(u => new UserAdminResponse
                {
                    Id = u.Id,
                    StrikerAzId = u.StrikerAzId,
                    FullName = u.FullName,
                    Email = u.Email,
                    Role = u.Role,
                    IsBanned = u.IsBanned,
                    CreatedAt = u.CreatedAt
                })
                .ToListAsync();

            return Ok(users);
        }

        [HttpPost("users/{id}/ban-toggle")]
        public async Task<IActionResult> ToggleBan(Guid id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null) return NotFound(new { message = "İstifadəçi tapılmadı" });
            
            var idClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (idClaim == id.ToString()) return BadRequest(new { message = "Özünüzü ban edə bilməzsiniz" });

            user.IsBanned = !user.IsBanned;
            await _context.SaveChangesAsync();

            var statusStr = user.IsBanned ? "Ban edildi" : "Banı açıldı";
            return Ok(new { message = $"İstifadəçi statusu dəyişdirildi: {statusStr}", isBanned = user.IsBanned });
        }

        [HttpPost("users/{id}/toggle-admin")]
        public async Task<IActionResult> ToggleAdmin(Guid id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null) return NotFound(new { message = "İstifadəçi tapılmadı" });

            var idClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (idClaim == id.ToString()) return BadRequest(new { message = "Öz rolunuzu dəyişdirə bilməzsiniz" });

            user.Role = user.Role == "Admin" ? "User" : "Admin";
            await _context.SaveChangesAsync();

            return Ok(new { message = $"İstifadəçi rolu dəyişdirildi: {user.Role}", role = user.Role });
        }

        // ─── Carousel Management ────────────────────────────────────────────────────
        [HttpGet("carousel")]
        public async Task<ActionResult<List<CarouselItemResponse>>> GetCarousels()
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

        [HttpPost("carousel")]
        public async Task<IActionResult> CreateCarousel([FromForm] CreateCarouselRequest request)
        {
            try
            {
                var imageUrl = await _uploadService.UploadImageAsync(request.Image, "carousels");

                var item = new CarouselItem
                {
                    Id = Guid.NewGuid(),
                    Title = request.Title,
                    Description = request.Description,
                    ImageUrl = imageUrl,
                    OrderIndex = request.OrderIndex,
                    CreatedAt = DateTime.UtcNow
                };

                _context.CarouselItems.Add(item);
                await _context.SaveChangesAsync();

                return Ok(new { message = "Karusel uğurla əlavə edildi." });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPut("carousel/{id}")]
        public async Task<IActionResult> UpdateCarousel(Guid id, [FromForm] UpdateCarouselRequest request)
        {
            var item = await _context.CarouselItems.FindAsync(id);
            if (item == null) return NotFound("Karusel elementi tapılmadı");

            item.Title = request.Title;
            item.Description = request.Description;
            item.OrderIndex = request.OrderIndex;

            if (request.Image != null)
            {
                try
                {
                    var imageUrl = await _uploadService.UploadImageAsync(request.Image, "carousels");
                    item.ImageUrl = imageUrl;
                }
                catch (Exception ex)
                {
                    return BadRequest(new { message = ex.Message });
                }
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = "Karusel uğurla yeniləndi." });
        }

        [HttpDelete("carousel/{id}")]
        public async Task<IActionResult> DeleteCarousel(Guid id)
        {
            var item = await _context.CarouselItems.FindAsync(id);
            if (item == null) return NotFound("Karusel elementi tapılmadı");

            _context.CarouselItems.Remove(item);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Karusel uğurla silindi." });
        }

        // ─── Report Management ──────────────────────────────────────────────────────
        [HttpGet("reports")]
        public async Task<ActionResult<List<ReportResponse>>> GetReports()
        {
            var reports = await _context.Reports
                .Include(r => r.ReporterUser)
                .Include(r => r.ReportedUser)
                .Include(r => r.ReportedTeam)
                .OrderByDescending(r => r.CreatedAt)
                .Select(r => new ReportResponse
                {
                    Id = r.Id,
                    ReporterUserId = r.ReporterUserId,
                    ReporterName = r.ReporterUser.FullName,
                    ReportedUserId = r.ReportedUserId,
                    ReportedUserName = r.ReportedUser != null ? r.ReportedUser.FullName : null,
                    ReportedTeamId = r.ReportedTeamId,
                    ReportedTeamName = r.ReportedTeam != null ? r.ReportedTeam.Name : null,
                    Reason = r.Reason,
                    Status = r.Status,
                    AdminReply = r.AdminReply,
                    CreatedAt = r.CreatedAt
                })
                .ToListAsync();

            return Ok(reports);
        }

        [HttpPost("reports/{id}/resolve")]
        public async Task<IActionResult> ResolveReport(Guid id, [FromBody] ResolveReportRequest request)
        {
            var report = await _context.Reports
                .Include(r => r.ReportedUser)
                .FirstOrDefaultAsync(r => r.Id == id);

            if (report == null) return NotFound(new { message = "Şikayət tapılmadı" });
            if (report.Status == "Resolved") return BadRequest(new { message = "Şikayət artıq həll edilib" });

            report.Status = "Resolved";
            report.AdminReply = request.AdminReply;

            // Optional On-the-spot Ban Feature
            if (request.BanReportedUser && report.ReportedUserId.HasValue && report.ReportedUser != null)
            {
                var idClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (idClaim != report.ReportedUserId.ToString()) // prevent self ban
                {
                    report.ReportedUser.IsBanned = true;
                }
            }

            // Send notification to reporter
            if (!string.IsNullOrWhiteSpace(request.AdminReply))
            {
                var notification = new Notification
                {
                    Id = Guid.NewGuid(),
                    RecipientUserId = report.ReporterUserId,
                    Message = $"Şikayətinizə Admin Cavabı: {request.AdminReply}",
                    Type = "ReportResolved",
                    CreatedAt = DateTime.UtcNow
                };
                _context.Notifications.Add(notification);
            }

            await _context.SaveChangesAsync();

            return Ok(new { message = "Şikayət həll edildi." });
        }
    }
}
