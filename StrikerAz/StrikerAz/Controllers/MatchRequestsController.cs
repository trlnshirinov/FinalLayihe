using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using StrikerAz.Application.DTOs.MatchRequest;
using StrikerAz.Application.Interfaces;

namespace StrikerAz.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class MatchRequestsController : ControllerBase
    {
        private readonly IMatchRequestService _matchRequestService;

        public MatchRequestsController(IMatchRequestService matchRequestService)
        {
            _matchRequestService = matchRequestService;
        }

        [HttpPost]
        public async Task<IActionResult> CreateMatchRequest([FromBody] CreateMatchRequestDto dto)
        {
            try
            {
                var userId = GetUserId();
                var result = await _matchRequestService.CreateRequestAsync(userId, dto);
                return CreatedAtAction(nameof(GetTeamMatchRequests), new { teamId = result.RequesterTeamId }, result);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { Message = ex.Message });
            }
        }

        [HttpGet("team/{teamId}")]
        public async Task<IActionResult> GetTeamMatchRequests(Guid teamId)
        {
            try
            {
                var userId = GetUserId();
                var requests = await _matchRequestService.GetTeamRequestsAsync(teamId, userId);
                return Ok(requests);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { Message = ex.Message });
            }
            catch (UnauthorizedAccessException ex)
            {
                return Forbid(ex.Message);
            }
        }

        [HttpPut("{id}/respond")]
        public async Task<IActionResult> RespondToMatchRequest(Guid id, [FromBody] RespondMatchRequestDto dto)
        {
            try
            {
                var userId = GetUserId();
                var result = await _matchRequestService.RespondToRequestAsync(userId, id, dto);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { Message = ex.Message });
            }
            catch (UnauthorizedAccessException ex)
            {
                return Forbid(ex.Message);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        private Guid GetUserId()
        {
            var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdString) || !Guid.TryParse(userIdString, out Guid userId))
            {
                throw new UnauthorizedAccessException("Invalid or missing user ID in token.");
            }
            return userId;
        }
    }
}
