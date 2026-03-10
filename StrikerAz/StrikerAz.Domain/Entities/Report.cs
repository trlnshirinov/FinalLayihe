using System;

namespace StrikerAz.Domain.Entities
{
    public class Report
    {
        public Guid Id { get; set; }
        public Guid ReporterUserId { get; set; }
        public Guid? ReportedUserId { get; set; }
        public Guid? ReportedTeamId { get; set; }
        public string Reason { get; set; } = string.Empty;
        public string Status { get; set; } = "Pending"; // "Pending", "Resolved"
        public string? AdminReply { get; set; }
        public DateTime CreatedAt { get; set; }

        // Navigation properties
        public User ReporterUser { get; set; } = null!;
        public User? ReportedUser { get; set; }
        public Team? ReportedTeam { get; set; }
    }
}
