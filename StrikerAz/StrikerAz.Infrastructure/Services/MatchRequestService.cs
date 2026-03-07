using System;
using System.Collections.Generic;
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
            var requesterTeam = await _context.Teams.FirstOrDefaultAsync(t => t.CaptainId == currentUserId);
            if (requesterTeam == null)
                throw new InvalidOperationException("You must be a team captain to send a match request.");

            if (requesterTeam.Id == dto.TargetTeamId)
                throw new InvalidOperationException("You cannot send a match request to your own team.");

            var targetTeam = await _context.Teams
                .Include(t => t.Captain)
                .FirstOrDefaultAsync(t => t.Id == dto.TargetTeamId);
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

            await _notificationService.CreateNotificationAsync(
                targetTeam.CaptainId,
                $"Your team '{targetTeam.Name}' received a match request from '{requesterTeam.Name}' for {dto.MatchDate:dd MMM yyyy HH:mm} at {dto.Location}."
            );

            return await GetMatchRequestDtoAsync(matchRequest.Id);
        }

        public async Task<IEnumerable<MatchRequestDto>> GetTeamRequestsAsync(Guid teamId, Guid currentUserId)
        {
            var team = await _context.Teams.FindAsync(teamId);
            if (team == null) throw new KeyNotFoundException("Team not found.");
            if (team.CaptainId != currentUserId)
                throw new UnauthorizedAccessException("Only the captain can view match requests.");

            var requests = await _context.MatchRequests
                .Include(mr => mr.RequesterTeam).ThenInclude(t => t.Captain)
                .Include(mr => mr.TargetTeam).ThenInclude(t => t.Captain)
                .Where(mr => mr.RequesterTeamId == teamId || mr.TargetTeamId == teamId)
                .OrderByDescending(mr => mr.CreatedAt)
                .ToListAsync();

            var dtos = new List<MatchRequestDto>();
            foreach (var req in requests)
                dtos.Add(MapToDto(req));

            return dtos;
        }

        public async Task<MatchRequestDto> RespondToRequestAsync(Guid currentUserId, Guid requestId, RespondMatchRequestDto dto)
        {
            var matchRequest = await _context.MatchRequests
                .Include(mr => mr.TargetTeam).ThenInclude(t => t.Captain)
                .Include(mr => mr.RequesterTeam).ThenInclude(t => t.Captain)
                .FirstOrDefaultAsync(mr => mr.Id == requestId);

            if (matchRequest == null)
                throw new KeyNotFoundException("Match request not found.");

            if (matchRequest.TargetTeam.CaptainId != currentUserId)
                throw new UnauthorizedAccessException("Only the captain of the target team can respond.");

            if (matchRequest.Status != "Pending")
                throw new InvalidOperationException("This request has already been processed.");

            matchRequest.Status = dto.Status;
            matchRequest.ProcessedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            string action = dto.Status == "Accepted" ? "accepted" : "declined";
            await _notificationService.CreateNotificationAsync(
                matchRequest.RequesterTeam.CaptainId,
                $"Your match request to '{matchRequest.TargetTeam.Name}' for {matchRequest.MatchDate:dd MMM yyyy HH:mm} has been {action}."
            );

            return MapToDto(matchRequest);
        }

        private async Task<MatchRequestDto> GetMatchRequestDtoAsync(Guid id)
        {
            var req = await _context.MatchRequests
                .Include(mr => mr.RequesterTeam).ThenInclude(t => t.Captain)
                .Include(mr => mr.TargetTeam).ThenInclude(t => t.Captain)
                .FirstOrDefaultAsync(mr => mr.Id == id);
            return MapToDto(req!);
        }

        private static MatchRequestDto MapToDto(MatchRequest req)
        {
            return new MatchRequestDto
            {
                Id = req.Id,
                RequesterTeamId = req.RequesterTeamId,
                RequesterTeam = new MatchRequestTeamInfo
                {
                    Id = req.RequesterTeam.Id,
                    Name = req.RequesterTeam.Name,
                    CaptainName = req.RequesterTeam.Captain?.FullName ?? ""
                },
                TargetTeamId = req.TargetTeamId,
                TargetTeam = new MatchRequestTeamInfo
                {
                    Id = req.TargetTeam.Id,
                    Name = req.TargetTeam.Name,
                    CaptainName = req.TargetTeam.Captain?.FullName ?? ""
                },
                MatchDate = req.MatchDate,
                Location = req.Location,
                Message = req.Message,
                Status = req.Status,
                CreatedAt = req.CreatedAt,
                ProcessedAt = req.ProcessedAt
            };
        }
    }
}
