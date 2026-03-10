using Microsoft.AspNetCore.Identity.Data;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

public class User
{
    public Guid Id { get; set; }
    public string StrikerAzId { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string? MobileNumber { get; set; }
    public int? Age { get; set; }
    public string? Position { get; set; }
    public string? ProfilePictureUrl { get; set; }
    public string? PlayablePositions { get; set; } // Stored as JSON or comma-separated
    public string? PlayableLocations { get; set; } // Stored as JSON or comma-separated
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }

    // Admin & Auth
    public string Role { get; set; } = "User"; // Default olaraq "User", adminlər üçün "Admin"
    public bool IsBanned { get; set; } = false;
    public bool IsEmailVerified { get; set; } = false;

    // Navigation properties
    public ICollection<Team> CaptainedTeams { get; set; } = new List<Team>();
    public ICollection<TeamMember> TeamMemberships { get; set; } = new List<TeamMember>();
    public ICollection<JoinRequest> JoinRequests { get; set; } = new List<JoinRequest>();
    public ICollection<Notification> Notifications { get; set; } = new List<Notification>();
    
    // Ratings
    public ICollection<StrikerAz.Domain.Entities.PlayerRating> RatingsGiven { get; set; } = new List<StrikerAz.Domain.Entities.PlayerRating>();
    public ICollection<StrikerAz.Domain.Entities.PlayerRating> RatingsReceived { get; set; } = new List<StrikerAz.Domain.Entities.PlayerRating>();
}
