using StrikerAz.Application.DTOs.Profile;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

public interface IProfileService
{
    Task<UserProfileResponse> GetMyProfileAsync(Guid userId);
    Task<UserProfileResponse> UpdateMyProfileAsync(Guid userId, UpdateProfileRequest request);
    Task<List<UserProfileResponse>> GetAllPlayersAsync();
    Task RatePlayerAsync(Guid raterId, Guid rateeId, int score);
}