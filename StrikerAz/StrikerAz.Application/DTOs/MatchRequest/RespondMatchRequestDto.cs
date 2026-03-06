using System.ComponentModel.DataAnnotations;

namespace StrikerAz.Application.DTOs.MatchRequest
{
    public class RespondMatchRequestDto
    {
        [Required]
        [RegularExpression("^(Accepted|Rejected)$", ErrorMessage = "Status must be 'Accepted' or 'Rejected'")]
        public string Status { get; set; } = string.Empty;
    }
}
