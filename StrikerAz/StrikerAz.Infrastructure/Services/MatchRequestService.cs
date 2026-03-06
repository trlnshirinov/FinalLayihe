using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using StrikerAz.Application.DTOs.MatchRequest;
using StrikerAz.Application.Interfaces;
using StrikerAz.Domain.Entities;

namespace StrikerAz.Infrastructure.Services
{
    public class MatchRequestService : IMatchRequestService
    {
        private readonly ApplicationDbContext _context;
        private readonly INotificationService _notificationService;

        public MatchRequestService(ApplicationDbContext context, INotificationService notificationService)
        {
            _context = context;
            _notificationService = notificationService;
        }

        public async Task<MatchRequestDto> CreateRequestAsync(Guid currentUserId, CreateMatchRequestDto dto)
        {
            // Find the team owned by the current user (requester)
            var requesterTeam = await _context.Teams.FirstOrDefaultAsync(t => t.CaptainId == currentUserId);
            if (requesterTeam == null)
                throw new InvalidOperationException("You must be a team captain to send a match request.");

            if (requesterTeam.Id == dto.TargetTeamId)
                throw new InvalidOperationException("You cannot send a match request to your own team.");

            var targetTeam = await _context.Teams.Include(t => t.Captain).FirstOrDefaultAsync(t => t.Id == dto.TargetTeamId);
            if (targetTeam == null)
                throw new KeyNotFoundException("Target team not found.");

            var matchRequest = new MatchRequest
            {
                Id = Guid.NewGuid(),
                RequesterTeamId = requesterTeam.Id,
                TargetTeamId = targetTeam.Id,
                MatchDate = dto.MatchDate,
                Location = dto.Location,
                Message = dto.Message,
                Status = "Pending",
                CreatedAt = DateTime.UtcNow
            };

            _context.MatchRequests.Add(matchRequest);
            await _context.SaveChangesAsync();

            // Notify the target team's captain
            await _notificationService.CreateNotificationAsync(
                targetTeam.CaptainId,
                $"Your team {targetTeam.Name} received a new match request from {requesterTeam.Name} for {dto.MatchDate:dd MMM yyyy HH:mm} at {dto.Location}."
            );

            return await GetMatchRequestDto(matchRequest.Id);
        }

        public async Task<IEnumerable<MatchRequestDto>> GetTeamRequestsAsync(Guid teamId, Guid currentUserId)
        {
            var team = await _context.Teams.FindAsync(teamId);
            if (team == null) throw new KeyNotFoundException("Team not found.");
            
            // Allow only the captain to view the requests
            if (team.CaptainId != currentUserId) 
                throw new UnauthorizedAccessException("Only the captain can view match requests.");

            var requests = await _context.MatchRequests
                .Include(mr => mr.RequesterTeam).ThenInclude(t => t.Captain)
                .Include(mr => mr.TargetTeam).ThenInclude(t => t.Captain)
                .Where(mr => mr.RequesterTeamId == teamId || mr.TargetTeamId == teamId)
                .OrderByDescending(mr => mr.CreatedAt)
                .ToListAsync();

            var dtos = new List<MatchRequestDto>();
            foreach(var req in requests)
            {
                dtos.Add(new MatchRequestDto
                {
                    Id = req.Id,
                    RequesterTeamId = req.RequesterTeamId,
                    RequesterTeam = MapToSummary(req.RequesterTeam),
                    TargetTeamId = req.TargetTeamId,
                    TargetTeam = MapToSummary(req.TargetTeam),
                    MatchDate = req.MatchDate,
                    Location = req.Location,
                    Message = req.Message,
                    Status = req.Status,
                    CreatedAt = req.CreatedAt,
                    ProcessedAt = req.ProcessedAt
                });
            }

            return dtos;
        }

        public async Task<MatchRequestDto> RespondToRequestAsync(Guid currentUserId, Guid requestId, RespondMatchRequestDto dto)
        {
            var matchRequest = await _context.MatchRequests
                .Include(mr => mr.TargetTeam)
                .Include(mr => mr.RequesterTeam)
                .FirstOrDefaultAsync(mr => mr.Id == requestId);

            if (matchRequest == null) 
                throw new KeyNotFoundException("Match request not found.");

            if (matchRequest.TargetTeam.CaptainId != currentUserId)
                throw new UnauthorizedAccessException("Only the captain of the target team can respond to this request.");

            if (matchRequest.Status != "Pending")
                throw new InvalidOperationException("This request has already been processed.");

            matchRequest.Status = dto.Status; // "Accepted" or "Rejected"
            matchRequest.ProcessedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            // Notify Requester
            string action = dto.Status == "Accepted" ? "accepted" : "declined";
            await _notificationService.CreateNotificationAsync(
                matchRequest.RequesterTeam.CaptainId,
                $"Your match request to {matchRequest.TargetTeam.Name} for {matchRequest.MatchDate:dd MMM yyyy HH:mm} has been {action}."
            );

            return await GetMatchRequestDto(requestId);
        }

        private async Task<MatchRequestDto> GetMatchRequestDto(Guid id)
        {
            var req = await _context.MatchRequests
                .Include(mr => mr.RequesterTeam).ThenInclude(t => t.Captain)
                .Include(mr => mr.TargetTeam).ThenInclude(t => t.Captain)
                .FirstOrDefaultAsync(mr => mr.Id == id);
                
            return new MatchRequestDto
            {
                Id = req.Id,
                RequesterTeamId = req.RequesterTeamId,
                RequesterTeam = MapToSummary(req.RequesterTeam),
                TargetTeamId = req.TargetTeamId,
                TargetTeam = MapToSummary(req.TargetTeam),
                MatchDate = req.MatchDate,
                Location = req.Location,
                Message = req.Message,
                Status = req.Status,
                CreatedAt = req.CreatedAt,
                ProcessedAt = req.ProcessedAt
            };
        }

        private TeamSummaryResponse MapToSummary(Team team)
        {
            return new TeamSummaryResponse(
                team.Id,
                team.Name,
                team.Description,
                team.Captain?.FullName ?? "Unknown",
                team.Members?.Count ?? 0,
                team.TargetPlayerCount,
                new List<string>(), // We can leave open positions empty for summary in this context
                0 // Average age 0 for summary
            );
        }
    }
}
