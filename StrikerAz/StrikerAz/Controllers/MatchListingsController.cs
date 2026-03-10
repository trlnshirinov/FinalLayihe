using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

[ApiController]
[Route("api/matchlistings")]
public class MatchListingsController : ControllerBase
{
    private readonly IMatchListingService _service;

    public MatchListingsController(IMatchListingService service)
    {
        _service = service;
    }

    private Guid GetCurrentUserId()
    {
        var claim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return Guid.Parse(claim!);
    }

    /// <summary>GET /api/matchlistings — Public: list all teams looking for a match</summary>
    [HttpGet]
    public async Task<ActionResult<List<MatchListingDto>>> GetAll()
    {
        var listings = await _service.GetAllListingsAsync();
        return Ok(listings);
    }

    /// <summary>POST /api/matchlistings — Authenticated captain: add/update own team listing</summary>
    [HttpPost]
    [Authorize]
    public async Task<ActionResult<MatchListingDto>> Upsert([FromBody] CreateMatchListingDto dto)
    {
        try
        {
            var userId = GetCurrentUserId();
            var result = await _service.UpsertListingAsync(userId, dto);
            return Ok(result);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    /// <summary>DELETE /api/matchlistings — Authenticated captain: remove own team listing</summary>
    [HttpDelete]
    [Authorize]
    public async Task<ActionResult> Remove()
    {
        try
        {
            var userId = GetCurrentUserId();
            await _service.RemoveListingAsync(userId);
            return Ok(new { message = "Listinq silindi." });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }
}
