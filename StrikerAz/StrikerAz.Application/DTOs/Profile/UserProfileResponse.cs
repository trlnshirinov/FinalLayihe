using System;

namespace StrikerAz.Application.DTOs.Profile
{
    public class UserProfileResponse
    {
        public Guid Id { get; set; }
        public string StrikerAzId { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? MobileNumber { get; set; }
        public int? Age { get; set; }
        public string? Position { get; set; }
        public string? ProfilePictureUrl { get; set; }
        public string? PlayablePositions { get; set; }
        public string? PlayableLocations { get; set; }
        
        // Ratings
        public double AverageRating { get; set; }
        public int TotalRatings { get; set; }
        public bool CanRate { get; set; }

        // Auth
        public string Role { get; set; } = string.Empty;
        public bool IsBanned { get; set; }
    }
}