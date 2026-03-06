using System;

namespace StrikerAz.Domain.Entities
{
    public class MatchRequest
    {
        public Guid Id { get; set; }
        
        public Guid RequesterTeamId { get; set; }
        public Team RequesterTeam { get; set; } = null!;
        
        public Guid TargetTeamId { get; set; }
        public Team TargetTeam { get; set; } = null!;
        
        public DateTime MatchDate { get; set; }
        public string Location { get; set; } = string.Empty;
        public string Message { get; set; } = string.Empty;
        
        public string Status { get; set; } = "Pending"; // Pending, Accepted, Rejected
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? ProcessedAt { get; set; }
    }
}
