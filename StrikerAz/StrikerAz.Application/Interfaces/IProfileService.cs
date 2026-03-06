public interface IProfileService
{
    Task<UserProfileResponse> GetMyProfileAsync(Guid userId);
    Task<UserProfileResponse> UpdateMyProfileAsync(Guid userId, UpdateProfileRequest request);
}