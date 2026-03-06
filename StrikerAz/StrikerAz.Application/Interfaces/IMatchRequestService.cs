using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using StrikerAz.Application.DTOs.MatchRequest;

namespace StrikerAz.Application.Interfaces
{
    public interface IMatchRequestService
    {
        Task<MatchRequestDto> CreateRequestAsync(Guid currentUserId, CreateMatchRequestDto dto);
        Task<IEnumerable<MatchRequestDto>> GetTeamRequestsAsync(Guid teamId, Guid currentUserId);
        Task<MatchRequestDto> RespondToRequestAsync(Guid currentUserId, Guid requestId, RespondMatchRequestDto dto);
    }
}
