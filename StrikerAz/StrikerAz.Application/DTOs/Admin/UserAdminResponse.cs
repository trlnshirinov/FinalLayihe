using System;

namespace StrikerAz.Application.DTOs.Admin
{
    public class UserAdminResponse
    {
        public Guid Id { get; set; }
        public string StrikerAzId { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty;
        public bool IsBanned { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
