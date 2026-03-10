using Microsoft.EntityFrameworkCore;
using StrikerAz.Domain.Entities;

public class MatchListingService : IMatchListingService
{
    private readonly ApplicationDbContext _context;

    public MatchListingService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<List<MatchListingDto>> GetAllListingsAsync()
    {
        var listings = await _context.MatchListings
            .Include(ml => ml.Team)
                .ThenInclude(t => t.Captain)
            .OrderByDescending(ml => ml.UpdatedAt)
            .ToListAsync();

        return listings.Select(ToDto).ToList();
    }

    public async Task<MatchListingDto> UpsertListingAsync(Guid captainUserId, CreateMatchListingDto dto)
    {
        // Verify user is a captain
        var team = await _context.Teams
            .Include(t => t.Captain)
            .FirstOrDefaultAsync(t => t.CaptainId == captainUserId)
            ?? throw new KeyNotFoundException("Sizin komandanız tapılmadı. Yalnız kapitanlar bu əməliyyatı edə bilər.");

        if (dto.CurrentPlayerCount < 1 || dto.CurrentPlayerCount > 30)
            throw new ArgumentException("Oyunçu sayı 1-30 arasında olmalıdır.");

        if (!dto.PreferredDays.Any())
            throw new ArgumentException("Ən azı bir gün seçin.");

        if (!dto.PreferredTimes.Any())
            throw new ArgumentException("Ən azı bir saat intervalı seçin.");

        var existing = await _context.MatchListings.FirstOrDefaultAsync(ml => ml.TeamId == team.Id);

        var days = string.Join(",", dto.PreferredDays);
        var times = string.Join(",", dto.PreferredTimes);

        if (existing != null)
        {
            existing.CurrentPlayerCount = dto.CurrentPlayerCount;
            existing.PreferredDays = days;
            existing.PreferredTimes = times;
            existing.UpdatedAt = DateTime.UtcNow;
        }
        else
        {
            existing = new MatchListing
            {
                Id = Guid.NewGuid(),
                TeamId = team.Id,
                CurrentPlayerCount = dto.CurrentPlayerCount,
                PreferredDays = days,
                PreferredTimes = times,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow,
            };
            existing.Team = team;
            _context.MatchListings.Add(existing);
        }

        await _context.SaveChangesAsync();

        // Reload with navigation
        var result = await _context.MatchListings
            .Include(ml => ml.Team).ThenInclude(t => t.Captain)
            .FirstAsync(ml => ml.Id == existing.Id);

        return ToDto(result);
    }

    public async Task RemoveListingAsync(Guid captainUserId)
    {
        var team = await _context.Teams.FirstOrDefaultAsync(t => t.CaptainId == captainUserId)
            ?? throw new KeyNotFoundException("Komanda tapılmadı.");

        var listing = await _context.MatchListings.FirstOrDefaultAsync(ml => ml.TeamId == team.Id)
            ?? throw new KeyNotFoundException("Bu komandanın aktiv listinqi yoxdur.");

        _context.MatchListings.Remove(listing);
        await _context.SaveChangesAsync();
    }

    private static MatchListingDto ToDto(MatchListing ml) => new(
        ml.Id,
        ml.TeamId,
        ml.Team.Name,
        ml.Team.Captain.FullName,
        ml.CurrentPlayerCount,
        string.IsNullOrEmpty(ml.PreferredDays) ? new List<string>() : ml.PreferredDays.Split(',').ToList(),
        string.IsNullOrEmpty(ml.PreferredTimes) ? new List<string>() : ml.PreferredTimes.Split(',').ToList(),
        ml.CreatedAt
    );
}
