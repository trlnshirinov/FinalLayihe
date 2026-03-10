using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using StrikerAz.Domain.Entities;
using StrikerAz.Application.DTOs.Admin;

namespace StrikerAz.Controllers
{
    [ApiController]
    [Route("api/reports")]
    [Authorize]
    public class ReportController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public ReportController(ApplicationDbContext context)
        {
            _context = context;
        }

        private Guid GetUserId()
        {
            var idClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return Guid.Parse(idClaim!);
        }

        [HttpPost("user/{id}")]
        public async Task<IActionResult> ReportUser(Guid id, [FromBody] ReportRequest request)
        {
            var myId = GetUserId();
            if (myId == id) return BadRequest(new { message = "Özünüzü şikayət edə bilməzsiniz" });

            var target = await _context.Users.FindAsync(id);
            if (target == null) return NotFound(new { message = "İstifadəçi tapılmadı" });

            var report = new Report
            {
                Id = Guid.NewGuid(),
                ReporterUserId = myId,
                ReportedUserId = id,
                Reason = request.Reason,
                Status = "Pending",
                CreatedAt = DateTime.UtcNow
            };

            // Notification: Bütün adminlərə bildiriş gedə bilər və sadəcə DB-də saxlanıla bilər (Hal hazırda DB kifayətdir)
            _context.Reports.Add(report);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Şikayətiniz qeydə alındı. Admin tərəfindən araşdırılacaq." });
        }

        [HttpPost("team/{id}")]
        public async Task<IActionResult> ReportTeam(Guid id, [FromBody] ReportRequest request)
        {
            var myId = GetUserId();
            var target = await _context.Teams.FindAsync(id);
            if (target == null) return NotFound(new { message = "Komanda tapılmadı" });

            if (target.CaptainId == myId) return BadRequest(new { message = "Öz komandanızı şikayət edə bilməzsiniz" });

            var report = new Report
            {
                Id = Guid.NewGuid(),
                ReporterUserId = myId,
                ReportedTeamId = id,
                Reason = request.Reason,
                Status = "Pending",
                CreatedAt = DateTime.UtcNow
            };

            _context.Reports.Add(report);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Şikayətiniz qeydə alındı. Admin tərəfindən araşdırılacaq." });
        }
    }
}
