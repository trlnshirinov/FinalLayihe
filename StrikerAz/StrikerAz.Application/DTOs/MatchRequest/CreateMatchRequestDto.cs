using System;
using System.ComponentModel.DataAnnotations;

namespace StrikerAz.Application.DTOs.MatchRequest
{
    public class CreateMatchRequestDto
    {
        [Required]
        public Guid TargetTeamId { get; set; }

        [Required]
        public DateTime MatchDate { get; set; }

        [Required]
        [MaxLength(255)]
        public string Location { get; set; } = string.Empty;

        [MaxLength(1000)]
        public string Message { get; set; } = string.Empty;
    }
}
