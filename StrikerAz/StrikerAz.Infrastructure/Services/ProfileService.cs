using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using StrikerAz.Application.DTOs.Profile;
using StrikerAz.Domain.Entities;

public class ProfileService : IProfileService
{
    private readonly ApplicationDbContext _context;

    private readonly IHttpContextAccessor _httpContextAccessor;

    public ProfileService(ApplicationDbContext context, IHttpContextAccessor httpContextAccessor)
    {
        _context = context;
        _httpContextAccessor = httpContextAccessor;
    }

    private Guid? GetCurrentUserId()
    {
        var uidSplit = _httpContextAccessor.HttpContext?.User?.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        if (Guid.TryParse(uidSplit, out var uid)) return uid;
        return null;
    }

    private static UserProfileResponse ToResponse(User user, double avgRating, int totalRatings, bool canRate)
    {
        return new UserProfileResponse
        {
            Id = user.Id,
            StrikerAzId = user.StrikerAzId,
            FullName = user.FullName,
            Email = user.Email,
            MobileNumber = user.MobileNumber,
            Age = user.Age,
            Position = user.Position,
            ProfilePictureUrl = user.ProfilePictureUrl,
            PlayablePositions = user.PlayablePositions,
            PlayableLocations = user.PlayableLocations,
            AverageRating = avgRating,
            TotalRatings = totalRatings,
            CanRate = canRate,
            Role = user.Role,
            IsBanned = user.IsBanned
        };
    }

    public async Task<UserProfileResponse> GetMyProfileAsync(Guid userId)
    {
        var user = await _context.Users
            .Include(u => u.RatingsReceived)
            .FirstOrDefaultAsync(u => u.Id == userId);
            
        if (user == null) throw new KeyNotFoundException("User not found");

        var avgRating = user.RatingsReceived.Any() ? user.RatingsReceived.Average(r => r.RatingValue) : 0;
        var totalRatings = user.RatingsReceived.Count;
        var canRate = await CheckIfCanRateAsync(GetCurrentUserId(), userId);

        return ToResponse(user, avgRating, totalRatings, canRate);
    }

    public async Task<UserProfileResponse> UpdateMyProfileAsync(Guid userId, UpdateProfileRequest request)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null) throw new KeyNotFoundException("User not found");

        user.FullName = request.FullName;
        user.MobileNumber = request.MobileNumber;
        user.Age = request.Age;
        user.Position = request.Position;
        user.PlayablePositions = request.PlayablePositions;
        user.PlayableLocations = request.PlayableLocations;
        user.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return await GetMyProfileAsync(userId);
    }

    public async Task<List<UserProfileResponse>> GetAllPlayersAsync()
    {
        var currentUserId = GetCurrentUserId();
        var users = await _context.Users
            .Include(u => u.RatingsReceived)
            .OrderByDescending(u => u.CreatedAt)
            .ToListAsync();

        var result = new List<UserProfileResponse>();
        foreach(var user in users)
        {
            var avgRating = user.RatingsReceived.Any() ? user.RatingsReceived.Average(r => r.RatingValue) : 0;
            var canRate = await CheckIfCanRateAsync(currentUserId, user.Id);
            result.Add(ToResponse(user, avgRating, user.RatingsReceived.Count, canRate));
        }

        return result;
    }

    public async Task RatePlayerAsync(Guid raterId, Guid rateeId, int score)
    {
        if (score < 1 || score > 5) throw new ArgumentException("Score must be between 1 and 5");
        if (raterId == rateeId) throw new InvalidOperationException("You cannot rate yourself");

        var canRate = await CheckIfCanRateAsync(raterId, rateeId);
        if (!canRate) throw new UnauthorizedAccessException("You cannot rate this player.");

        var existingRating = await _context.PlayerRatings
            .FirstOrDefaultAsync(pr => pr.RaterId == raterId && pr.RateeId == rateeId);

        if (existingRating != null)
        {
            existingRating.RatingValue = score;
        }
        else
        {
            _context.PlayerRatings.Add(new StrikerAz.Domain.Entities.PlayerRating
            {
                Id = Guid.NewGuid(),
                RaterId = raterId,
                RateeId = rateeId,
                RatingValue = score,
                CreatedAt = DateTime.UtcNow
            });
        }
        await _context.SaveChangesAsync();
    }

    private Task<bool> CheckIfCanRateAsync(Guid? raterId, Guid rateeId)
    {
        if (!raterId.HasValue || raterId.Value == rateeId) return Task.FromResult(false);
        return Task.FromResult(true);
    }
}