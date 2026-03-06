using System;

namespace StrikerAz.Application.DTOs.MatchRequest
{
    public class MatchRequestDto
    {
        public Guid Id { get; set; }
        
        public Guid RequesterTeamId { get; set; }
        public TeamSummaryResponse RequesterTeam { get; set; } = null!;
        
        public Guid TargetTeamId { get; set; }
        public TeamSummaryResponse TargetTeam { get; set; } = null!;
        
        public DateTime MatchDate { get; set; }
        public string Location { get; set; } = string.Empty;
        public string Message { get; set; } = string.Empty;
        
        public string Status { get; set; } = string.Empty;
        
        public DateTime CreatedAt { get; set; }
        public DateTime? ProcessedAt { get; set; }
    }
}
