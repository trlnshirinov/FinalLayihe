using StrikerAz.Domain.Entities;

namespace StrikerAz.Domain.Entities
{
    public class MatchListing
    {
        public Guid Id { get; set; }
        public Guid TeamId { get; set; }
        public int CurrentPlayerCount { get; set; }

        // Stored as comma-separated: "Monday,Wednesday,Friday"
        public string PreferredDays { get; set; } = string.Empty;

        // Stored as comma-separated: "Morning,Evening"
        public string PreferredTimes { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }

        // Navigation
        public Team Team { get; set; } = null!;
    }
}
