using Microsoft.AspNetCore.Identity.Data;
using Microsoft.EntityFrameworkCore;

public class TeamService : ITeamService
{
    private readonly ApplicationDbContext _context;
    private readonly INotificationService _notificationService;

    public TeamService(ApplicationDbContext context, INotificationService notificationService)
    {
        _context = context;
        _notificationService = notificationService;
    }

    public async Task<TeamDetailResponse> CreateTeamAsync(Guid userId, CreateTeamRequest request)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null) throw new KeyNotFoundException("User not found");

        // Check if user has Age and Position filled
        if (!user.Age.HasValue || string.IsNullOrEmpty(user.Position))
            throw new InvalidOperationException("Please complete your profile (Age and Position) before creating a team");

        // Check if team name is unique
        if (await _context.Teams.AnyAsync(t => t.Name == request.Name))
            throw new InvalidOperationException("Team name already exists");

        var team = new Team
        {
            Id = Guid.NewGuid(),
            Name = request.Name,
            Description = request.Description,
            TargetPlayerCount = request.TargetPlayerCount,
            CaptainId = userId,
            CreatedAt = DateTime.UtcNow
        };

        _context.Teams.Add(team);

        // Add captain as first member
        var captainMembership = new TeamMember
        {
            TeamId = team.Id,
            UserId = userId,
            Position = user.Position!,
            JoinedAt = DateTime.UtcNow
        };

        _context.TeamMembers.Add(captainMembership);
        await _context.SaveChangesAsync();

        return await GetTeamByIdAsync(team.Id);
    }

    public async Task<List<TeamSummaryResponse>> GetTeamsAsync(string? search, string? position, string? sortBy)
    {
        var query = _context.Teams
            .Include(t => t.Captain)
            .Include(t => t.Members)
            .ThenInclude(m => m.User)
            .AsQueryable();

        // Apply filters
        if (!string.IsNullOrEmpty(search))
            query = query.Where(t => t.Name.Contains(search));

        var teams = await query.ToListAsync();

        var summaries = teams.Select(t => new TeamSummaryResponse(
            t.Id,
            t.Name,
            t.Description,
            t.Captain.FullName,
            t.Members.Count,
            t.TargetPlayerCount,
            GetOpenPositions(t),
            GetAverageAge(t)
        )).ToList();

        // Apply position filter
        if (!string.IsNullOrEmpty(position))
            summaries = summaries.Where(s => s.OpenPositions.Contains(position)).ToList();

        // Apply sorting
        summaries = sortBy?.ToLower() switch
        {
            "averageage" => summaries.OrderBy(s => s.AverageAge).ToList(),
            _ => summaries.OrderByDescending(s => s.Id).ToList() // Default: by creation date
        };

        return summaries;
    }

    public async Task<TeamDetailResponse> GetTeamByIdAsync(Guid teamId)
    {
        var team = await _context.Teams
            .Include(t => t.Captain)
            .Include(t => t.Members)
            .ThenInclude(m => m.User)
            .FirstOrDefaultAsync(t => t.Id == teamId);

        if (team == null) throw new KeyNotFoundException("Team not found");

        return new TeamDetailResponse(
            team.Id,
            team.Name,
            team.Description,
            new CaptainInfo(team.Captain.Id, team.Captain.FullName),
            team.Members.Select(m => new RosterMember(m.User.Id, m.User.FullName, m.Position)).ToList(),
            GetOpenPositions(team),
            GetAverageAge(team)
        );
    }

    public async Task<TeamDetailResponse?> GetMyTeamAsync(Guid userId)
    {
        var team = await _context.Teams
            .Include(t => t.Captain)
            .Include(t => t.Members)
            .ThenInclude(m => m.User)
            .FirstOrDefaultAsync(t => t.CaptainId == userId);

        if (team == null) return null;

        return new TeamDetailResponse(
            team.Id,
            team.Name,
            team.Description,
            new CaptainInfo(team.Captain.Id, team.Captain.FullName),
            team.Members.Select(m => new RosterMember(m.User.Id, m.User.FullName, m.Position)).ToList(),
            GetOpenPositions(team),
            GetAverageAge(team)
        );
    }

    public async Task<TeamDetailResponse> UpdateTeamAsync(Guid userId, Guid teamId, UpdateTeamRequest request)
    {
        var team = await _context.Teams.FindAsync(teamId);
        if (team == null) throw new KeyNotFoundException("Team not found");
        if (team.CaptainId != userId) throw new UnauthorizedAccessException("Only the captain can update the team");

        // Check if new name is unique (if changed)
        if (team.Name != request.Name && await _context.Teams.AnyAsync(t => t.Name == request.Name))
            throw new InvalidOperationException("Team name already exists");

        team.Name = request.Name;
        team.Description = request.Description;
        team.TargetPlayerCount = request.TargetPlayerCount;
        team.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return await GetTeamByIdAsync(teamId);
    }

    public async Task DeleteTeamAsync(Guid userId, Guid teamId)
    {
        var team = await _context.Teams.FindAsync(teamId);
        if (team == null) throw new KeyNotFoundException("Team not found");
        if (team.CaptainId != userId) throw new UnauthorizedAccessException("Only the captain can delete the team");

        _context.Teams.Remove(team);
        await _context.SaveChangesAsync();
    }

    public async Task ApplyToTeamAsync(Guid userId, Guid teamId, ApplyToTeamRequest request)
    {
        var user = await _context.Users.FindAsync(userId);
        var team = await _context.Teams.Include(t => t.Captain).FirstOrDefaultAsync(t => t.Id == teamId);

        if (user == null) throw new KeyNotFoundException("User not found");
        if (team == null) throw new KeyNotFoundException("Team not found");

        // Check if already a member
        if (await _context.TeamMembers.AnyAsync(tm => tm.TeamId == teamId && tm.UserId == userId))
            throw new InvalidOperationException("You are already a member of this team");

        // Check if already has pending request
        if (await _context.JoinRequests.AnyAsync(jr => jr.TeamId == teamId && jr.UserId == userId && jr.Status == "Pending"))
            throw new InvalidOperationException("You already have a pending request for this team");

        var joinRequest = new JoinRequest
        {
            Id = Guid.NewGuid(),
            TeamId = teamId,
            UserId = userId,
            Position = request.Position,
            Status = "Pending",
            CreatedAt = DateTime.UtcNow
        };

        _context.JoinRequests.Add(joinRequest);
        await _context.SaveChangesAsync();

        // Send typed notification to captain so they can accept/reject from notifications page
        await _notificationService.CreateTypedNotificationAsync(
            team.CaptainId,
            $"{user.FullName} komandanıza {request.Position} mövqeyindən qoşulmaq üçün müraciət etdi.",
            "JoinRequest",
            joinRequest.Id,
            teamId
        );
    }

    public async Task<List<JoinRequestResponse>> GetTeamRequestsAsync(Guid userId, Guid teamId)
    {
        var team = await _context.Teams.FindAsync(teamId);
        if (team == null) throw new KeyNotFoundException("Team not found");
        if (team.CaptainId != userId) throw new UnauthorizedAccessException("Only the captain can view join requests");

        var requests = await _context.JoinRequests
            .Include(jr => jr.User)
            .Where(jr => jr.TeamId == teamId && jr.Status == "Pending")
            .OrderByDescending(jr => jr.CreatedAt)
            .ToListAsync();

        return requests.Select(jr => new JoinRequestResponse(
            jr.Id,
            jr.UserId,
            jr.User.FullName,
            jr.Position,
            jr.Status,
            jr.CreatedAt
        )).ToList();
    }

    public async Task AcceptJoinRequestAsync(Guid userId, Guid teamId, Guid requestId)
    {
        var team = await _context.Teams.FindAsync(teamId);
        if (team == null) throw new KeyNotFoundException("Team not found");
        if (team.CaptainId != userId) throw new UnauthorizedAccessException("Only the captain can accept requests");

        var request = await _context.JoinRequests
            .Include(jr => jr.User)
            .FirstOrDefaultAsync(jr => jr.Id == requestId && jr.TeamId == teamId);

        if (request == null) throw new KeyNotFoundException("Join request not found");
        if (request.Status != "Pending") throw new InvalidOperationException("Request has already been processed");

        // Update request status
        request.Status = "Accepted";
        request.ProcessedAt = DateTime.UtcNow;

        // Add user to team
        var teamMember = new TeamMember
        {
            TeamId = teamId,
            UserId = request.UserId,
            Position = request.Position,
            JoinedAt = DateTime.UtcNow
        };

        _context.TeamMembers.Add(teamMember);
        await _context.SaveChangesAsync();

        // Send notification to applicant
        await _notificationService.CreateNotificationAsync(
            request.UserId,
            $"Congratulations! You have been accepted to join {team.Name}"
        );
    }

    public async Task RejectJoinRequestAsync(Guid userId, Guid teamId, Guid requestId)
    {
        var team = await _context.Teams.FindAsync(teamId);
        if (team == null) throw new KeyNotFoundException("Team not found");
        if (team.CaptainId != userId) throw new UnauthorizedAccessException("Only the captain can reject requests");

        var request = await _context.JoinRequests
            .Include(jr => jr.User)
            .FirstOrDefaultAsync(jr => jr.Id == requestId && jr.TeamId == teamId);

        if (request == null) throw new KeyNotFoundException("Join request not found");
        if (request.Status != "Pending") throw new InvalidOperationException("Request has already been processed");

        request.Status = "Rejected";
        request.ProcessedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        // Send notification to applicant
        await _notificationService.CreateNotificationAsync(
            request.UserId,
            $"Your application to join {team.Name} has been declined"
        );
    }

    private List<string> GetOpenPositions(Team team)
    {
        var allPositions = new[] { "Goalkeeper", "Defender", "Midfielder", "Forward" };
        var filledPositions = team.Members.Select(m => m.Position).ToList();
        return allPositions.Where(p => !filledPositions.Contains(p)).ToList();
    }

    private double GetAverageAge(Team team)
    {
        var ages = team.Members
            .Select(m => m.User.Age)
            .Where(age => age.HasValue)
            .Select(age => age!.Value)
            .ToList();

        return ages.Any() ? ages.Average() : 0;
    }
}