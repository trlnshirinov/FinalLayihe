public class ProfileService : IProfileService
{
    private readonly ApplicationDbContext _context;

    public ProfileService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<UserProfileResponse> GetMyProfileAsync(Guid userId)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null) throw new KeyNotFoundException("User not found");

        return new UserProfileResponse(
            user.Id,
            user.StrikerAzId,
            user.FullName,
            user.Email,
            user.MobileNumber,
            user.Age,
            user.Position,
            user.ProfilePictureUrl
        );
    }

    public async Task<UserProfileResponse> UpdateMyProfileAsync(Guid userId, UpdateProfileRequest request)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null) throw new KeyNotFoundException("User not found");

        user.FullName = request.FullName;
        user.MobileNumber = request.MobileNumber;
        user.Age = request.Age;
        user.Position = request.Position;
        user.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return await GetMyProfileAsync(userId);
    }
}