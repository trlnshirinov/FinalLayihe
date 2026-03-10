using System;

namespace StrikerAz.Domain.Entities
{
    public class PlayerRating
    {
        public Guid Id { get; set; }
        
        // Qiymətləndirən (Rater)
        public Guid RaterId { get; set; }
        public User Rater { get; set; } = null!;

        // Qiymətləndirilən (Ratee)
        public Guid RateeId { get; set; }
        public User Ratee { get; set; } = null!;

        public int RatingValue { get; set; } // 1-to-5
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
