using System;
using System.ComponentModel.DataAnnotations;

namespace StrikerAz.Application.DTOs.Admin
{
    public class ReportRequest
    {
        [Required]
        [MaxLength(1000)]
        public string Reason { get; set; } = string.Empty;
    }

    public class ResolveReportRequest
    {
        public string? AdminReply { get; set; }
        public bool BanReportedUser { get; set; } = false;
    }

    public class ReportResponse
    {
        public Guid Id { get; set; }
        public Guid ReporterUserId { get; set; }
        public string ReporterName { get; set; } = string.Empty;
        
        public Guid? ReportedUserId { get; set; }
        public string? ReportedUserName { get; set; }
        
        public Guid? ReportedTeamId { get; set; }
        public string? ReportedTeamName { get; set; }

        public string Reason { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public string? AdminReply { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
