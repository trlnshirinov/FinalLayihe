using System;

namespace StrikerAz.Domain.Entities
{
    public class EmailVerificationToken
    {
        public Guid Id { get; set; }
        public string Token { get; set; } = string.Empty;
        public Guid UserId { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime ExpiresAt { get; set; }
        public bool IsUsed { get; set; } = false;

        public User User { get; set; } = null!;
    }
}
