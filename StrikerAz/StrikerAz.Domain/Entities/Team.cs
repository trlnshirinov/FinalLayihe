using Microsoft.AspNetCore.Identity.Data;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

public class Team
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public int TargetPlayerCount { get; set; }
    public Dictionary<string, int> RequiredPositions { get; set; } = new();
    public Guid CaptainId { get; set; }
    public string? LogoUrl { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }

    // Navigation properties
    public User Captain { get; set; } = null!;
    public ICollection<TeamMember> Members { get; set; } = new List<TeamMember>();
    public ICollection<JoinRequest> JoinRequests { get; set; } = new List<JoinRequest>();

    public ICollection<StrikerAz.Domain.Entities.MatchRequest> SentMatchRequests { get; set; } = new List<StrikerAz.Domain.Entities.MatchRequest>();
    public ICollection<StrikerAz.Domain.Entities.MatchRequest> ReceivedMatchRequests { get; set; } = new List<StrikerAz.Domain.Entities.MatchRequest>();
}