using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using StrikerAz.Application.Interfaces;
using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

[ApiController]
[Route("api/teams")]
[Authorize]
public class TeamsController : ControllerBase
{
    private readonly ITeamService _teamService;
    private readonly IUploadService _uploadService;
    private readonly ApplicationDbContext _context;

    public TeamsController(ITeamService teamService, IUploadService uploadService, ApplicationDbContext context)
    {
        _teamService = teamService;
        _uploadService = uploadService;
        _context = context;
    }

    private Guid GetCurrentUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return Guid.Parse(userIdClaim!);
    }

    [HttpPost]
    public async Task<ActionResult<TeamDetailResponse>> CreateTeam([FromBody] CreateTeamRequest request)
    {
        // ...
        try
        {
            var userId = GetCurrentUserId();
            var team = await _teamService.CreateTeamAsync(userId, request);
            return CreatedAtAction(nameof(GetTeamById), new { teamId = team.Id }, team);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { error = ex.Message });
        }
    }

    [HttpPost("{teamId}/upload-logo")]
    public async Task<IActionResult> UploadLogo(Guid teamId, IFormFile file)
    {
        var userId = GetCurrentUserId();
        
        try
        {
            var team = await _context.Teams.FindAsync(teamId);
            if (team == null) return NotFound("Team not found");

            if (team.CaptainId != userId)
                return Forbid("Only the captain can upload team logo");

            var logoUrl = await _uploadService.UploadImageAsync(file, "teams");
            
            team.LogoUrl = logoUrl;
            team.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return Ok(new { logoUrl });
        }
        catch (ArgumentException ex) { return BadRequest(new { message = ex.Message }); }
        catch (InvalidOperationException ex) { return BadRequest(new { message = ex.Message }); }
        catch (Exception) { return StatusCode(500, new { message = "Loqo yüklənərkən xəta baş verdi." }); }
    }

    [HttpGet("my")]
    public async Task<ActionResult<TeamDetailResponse>> GetMyTeam()
    // ...
    {
        var userId = GetCurrentUserId();
        var team = await _teamService.GetMyTeamAsync(userId);
        if (team == null) return NotFound(new { error = "You are not a captain of any team" });
        return Ok(team);
    }

    [HttpGet]
    public async Task<ActionResult<List<TeamSummaryResponse>>> GetTeams(
        [FromQuery] string? search,
        [FromQuery] string? position,
        [FromQuery] string? sortBy)
    {
        var teams = await _teamService.GetTeamsAsync(search, position, sortBy);
        return Ok(teams);
    }

    [HttpGet("{teamId}")]
    public async Task<ActionResult<TeamDetailResponse>> GetTeamById(Guid teamId)
    {
        try
        {
            var team = await _teamService.GetTeamByIdAsync(teamId);
            return Ok(team);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { error = ex.Message });
        }
    }

    [HttpPut("{teamId}")]
    public async Task<ActionResult<TeamDetailResponse>> UpdateTeam(
        Guid teamId,
        [FromBody] UpdateTeamRequest request)
    {
        try
        {
            var userId = GetCurrentUserId();
            var team = await _teamService.UpdateTeamAsync(userId, teamId, request);
            return Ok(team);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { error = ex.Message });
        }
        catch (UnauthorizedAccessException ex)
        {
            return Forbid();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
    }

    [HttpDelete("{teamId}")]
    public async Task<ActionResult> DeleteTeam(Guid teamId)
    {
        try
        {
            var userId = GetCurrentUserId();
            await _teamService.DeleteTeamAsync(userId, teamId);
            return NoContent();
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { error = ex.Message });
        }
        catch (UnauthorizedAccessException ex)
        {
            return Forbid();
        }
    }

    [HttpPost("{teamId}/apply")]
    public async Task<ActionResult> ApplyToTeam(Guid teamId, [FromBody] ApplyToTeamRequest request)
    {
        try
        {
            var userId = GetCurrentUserId();
            await _teamService.ApplyToTeamAsync(userId, teamId, request);
            return Ok(new { message = "Application submitted successfully" });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { error = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
    }

    [HttpGet("{teamId}/requests")]
    public async Task<ActionResult<List<JoinRequestResponse>>> GetTeamRequests(Guid teamId)
    {
        try
        {
            var userId = GetCurrentUserId();
            var requests = await _teamService.GetTeamRequestsAsync(userId, teamId);
            return Ok(requests);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { error = ex.Message });
        }
        catch (UnauthorizedAccessException ex)
        {
            return Forbid();
        }
    }

    [HttpPost("{teamId}/requests/{requestId}/accept")]
    public async Task<ActionResult> AcceptJoinRequest(Guid teamId, Guid requestId)
    {
        try
        {
            var userId = GetCurrentUserId();
            await _teamService.AcceptJoinRequestAsync(userId, teamId, requestId);
            return Ok(new { message = "Join request accepted" });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { error = ex.Message });
        }
        catch (UnauthorizedAccessException ex)
        {
            return Forbid();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
    }

    [HttpPost("{teamId}/requests/{requestId}/reject")]
    public async Task<ActionResult> RejectJoinRequest(Guid teamId, Guid requestId)
    {
        try
        {
            var userId = GetCurrentUserId();
            await _teamService.RejectJoinRequestAsync(userId, teamId, requestId);
            return Ok(new { message = "Join request rejected" });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { error = ex.Message });
        }
        catch (UnauthorizedAccessException ex)
        {
            return Forbid();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
    }

    [HttpDelete("{teamId}/members/{memberId}")]
    public async Task<ActionResult> RemoveMember(Guid teamId, Guid memberId)
    {
        try
        {
            var userId = GetCurrentUserId();
            await _teamService.RemoveMemberAsync(userId, teamId, memberId);
            return NoContent();
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { error = ex.Message });
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
    }
}
