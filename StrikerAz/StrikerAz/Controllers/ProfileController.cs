using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StrikerAz.Application.DTOs.Profile;
using System.Security.Claims;
using StrikerAz.Application.Interfaces;
using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

[ApiController]
[Route("api/profile")]
[Authorize]
public class ProfileController : ControllerBase
{
    private readonly IProfileService _profileService;
    private readonly IUploadService _uploadService;
    private readonly ApplicationDbContext _context;

    public ProfileController(IProfileService profileService, IUploadService uploadService, ApplicationDbContext context)
    {
        _profileService = profileService;
        _uploadService = uploadService;
        _context = context;
    }

    private Guid GetCurrentUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return Guid.Parse(userIdClaim!);
    }

    [HttpGet("me")]
    public async Task<ActionResult<UserProfileResponse>> GetMyProfile()
    {
        // ... (rest of GetMyProfile)
        try
        {
            var userId = GetCurrentUserId();
            var profile = await _profileService.GetMyProfileAsync(userId);
            return Ok(profile);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { error = ex.Message });
        }
    }

    [HttpPut("me")]
    public async Task<ActionResult<UserProfileResponse>> UpdateMyProfile([FromBody] UpdateProfileRequest request)
    {
        // ... (rest of UpdateMyProfile)
        try
        {
            var userId = GetCurrentUserId();
            var profile = await _profileService.UpdateMyProfileAsync(userId, request);
            return Ok(profile);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { error = ex.Message });
        }
    }

    [HttpPost("upload-image")]
    public async Task<IActionResult> UploadImage(IFormFile file)
    {
        var userId = GetCurrentUserId();
        
        try
        {
            var imageUrl = await _uploadService.UploadImageAsync(file, "users");
            
            var user = await _context.Users.FindAsync(userId);
            if (user == null) return NotFound("User not found");

            user.ProfilePictureUrl = imageUrl;
            user.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return Ok(new { imageUrl });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception)
        {
            return StatusCode(500, new { message = "Şəkil yüklənərkən xəta baş verdi." });
        }
    }

    [HttpGet("players")]
    [AllowAnonymous]
    public async Task<ActionResult<List<UserProfileResponse>>> GetAllPlayers()
    {
        var players = await _profileService.GetAllPlayersAsync();
        return Ok(players);
    }

    [HttpPost("{id}/rate")]
    public async Task<IActionResult> RatePlayer(Guid id, [FromQuery] int score)
    {
        try
        {
            var raterId = GetCurrentUserId();
            await _profileService.RatePlayerAsync(raterId, id, score);
            return Ok(new { message = "Oyunçu uğurla qiymətləndirildi." });
        }
        catch (UnauthorizedAccessException ex)
        {
            return Forbid(ex.Message);
        }
        catch (InvalidOperationException ex) // özünə rating cəhdi
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (ArgumentException ex) // yanlış score
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception)
        {
            return StatusCode(500, new { message = "Qiymətləndirmə zamanı xəta baş verdi." });
        }
    }
}
