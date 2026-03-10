using BCrypt.Net;
using Microsoft.EntityFrameworkCore;
using StrikerAz.Application.Interfaces;

public class AuthService : IAuthService
{
    private readonly ApplicationDbContext _context;
    private readonly ITokenService _tokenService;
    private readonly IMailService _mailService;
    private static readonly TimeSpan RefreshTokenLifetime = TimeSpan.FromDays(30);

    public AuthService(ApplicationDbContext context, ITokenService tokenService, IMailService mailService)
    {
        _context = context;
        _tokenService = tokenService;
        _mailService = mailService;
    }

    public async Task<RegisterUserResponse> RegisterAsync(RegisterUserRequest request)
    {
        if (await _context.Users.AnyAsync(u => u.Email == request.Email))
            throw new InvalidOperationException("Email already registered");

        var strikerAzId = await GenerateUniqueStrikerAzIdAsync();
        var passwordHash = BCrypt.Net.BCrypt.HashPassword(request.Password);

        var user = new User
        {
            Id = Guid.NewGuid(),
            StrikerAzId = strikerAzId,
            FullName = request.FullName,
            Email = request.Email,
            PasswordHash = passwordHash,
            CreatedAt = DateTime.UtcNow,
            IsEmailVerified = false
        };

        _context.Users.Add(user);

        // Generate Verification Token
        var tokenValue = Convert.ToBase64String(System.Security.Cryptography.RandomNumberGenerator.GetBytes(64));
        var verificationToken = new StrikerAz.Domain.Entities.EmailVerificationToken
        {
            Id = Guid.NewGuid(),
            Token = tokenValue,
            UserId = user.Id,
            CreatedAt = DateTime.UtcNow,
            ExpiresAt = DateTime.UtcNow.AddHours(24),
            IsUsed = false
        };

        _context.EmailVerificationTokens.Add(verificationToken);

        await _context.SaveChangesAsync();

        // Send Email
        var verificationUrl = $"https://localhost:7091/api/auth/verify-email?token={Uri.EscapeDataString(tokenValue)}";
        var emailBody = $@"
            <h1>Welcome to StrikerAz, {user.FullName}!</h1>
            <p>Please confirm your email address by clicking the link below:</p>
            <p><a href='{verificationUrl}'>Verify Email</a></p>
            <p>If you did not create an account, no further action is required.</p>
        ";

        await _mailService.SendEmailAsync(user.Email, "Verify your StrikerAz Account", emailBody);

        return new RegisterUserResponse(user.Id, user.StrikerAzId, user.FullName, user.Email);
    }

    public async Task<LoginResponse> LoginAsync(LoginRequest request)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == request.Email);

        if (user == null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            throw new UnauthorizedAccessException("Invalid email or password");

        if (!user.IsEmailVerified)
            throw new UnauthorizedAccessException("Please verify your email address before logging in.");

        if (user.IsBanned)
            throw new UnauthorizedAccessException("Your account has been banned by an administrator.");

        return await GenerateTokensForUserAsync(user);
    }

    public async Task<LoginResponse> RefreshAsync(RefreshTokenRequest request)
    {
        var storedToken = await _context.RefreshTokens
            .Include(rt => rt.User)
            .FirstOrDefaultAsync(rt => rt.Token == request.RefreshToken);

        if (storedToken == null)
            throw new UnauthorizedAccessException("Invalid refresh token");

        if (storedToken.IsRevoked)
            throw new UnauthorizedAccessException("Refresh token has been revoked");

        if (storedToken.ExpiresAt < DateTime.UtcNow)
            throw new UnauthorizedAccessException("Refresh token has expired");

        // Köhnəni ləğv et (token rotation)
        storedToken.IsRevoked = true;
        _context.RefreshTokens.Update(storedToken);

        // Yeni token-lər yarat
        var response = await GenerateTokensForUserAsync(storedToken.User);
        await _context.SaveChangesAsync();

        return response;
    }

    public async Task LogoutAsync(Guid userId, string refreshToken, string accessTokenJti)
    {
        // Refresh token-ı ləğv et
        var storedToken = await _context.RefreshTokens
            .FirstOrDefaultAsync(rt => rt.Token == refreshToken && rt.UserId == userId);

        if (storedToken != null)
        {
            storedToken.IsRevoked = true;
            _context.RefreshTokens.Update(storedToken);
        }

        // Access token-ı blacklist et
        if (!string.IsNullOrEmpty(accessTokenJti))
        {
            var blacklisted = new BlacklistedToken
            {
                Id = Guid.NewGuid(),
                Jti = accessTokenJti,
                ExpiresAt = DateTime.UtcNow.AddMinutes(15), // Access token TTL ilə eyni
                CreatedAt = DateTime.UtcNow
            };
            _context.BlacklistedTokens.Add(blacklisted);
        }

        await _context.SaveChangesAsync();
    }

    public async Task ForgotPasswordAsync(ForgotPasswordRequest request)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == request.Email);
        if (user == null) return; // Email mövcudluğunu aşkar etmə
        // TODO: Reset token yarat və email göndər
    }

    public async Task VerifyEmailAsync(string token)
    {
        var verificationToken = await _context.EmailVerificationTokens
            .Include(t => t.User)
            .FirstOrDefaultAsync(t => t.Token == token);

        if (verificationToken == null)
            throw new UnauthorizedAccessException("Invalid verification token.");

        if (verificationToken.IsUsed)
            throw new UnauthorizedAccessException("This verification token has already been used.");

        if (verificationToken.ExpiresAt < DateTime.UtcNow)
            throw new UnauthorizedAccessException("This verification token has expired.");

        verificationToken.IsUsed = true;
        verificationToken.User.IsEmailVerified = true;

        await _context.SaveChangesAsync();
    }

    // ─── Private Helpers ────────────────────────────────────────────

    private async Task<LoginResponse> GenerateTokensForUserAsync(User user)
    {
        var accessToken = _tokenService.GenerateJwtToken(user);
        var refreshTokenValue = _tokenService.GenerateRefreshToken();
        var expiry = DateTime.UtcNow.Add(RefreshTokenLifetime);

        var refreshToken = new RefreshToken
        {
            Id = Guid.NewGuid(),
            Token = refreshTokenValue,
            UserId = user.Id,
            ExpiresAt = expiry,
            IsRevoked = false,
            CreatedAt = DateTime.UtcNow
        };

        _context.RefreshTokens.Add(refreshToken);
        await _context.SaveChangesAsync();

        return new LoginResponse(accessToken, refreshTokenValue, expiry);
    }

    private async Task<string> GenerateUniqueStrikerAzIdAsync()
    {
        var lastUser = await _context.Users
            .OrderByDescending(u => u.CreatedAt)
            .FirstOrDefaultAsync();

        int nextNumber = 1001;
        if (lastUser != null && !string.IsNullOrEmpty(lastUser.StrikerAzId))
        {
            var lastNumber = int.Parse(lastUser.StrikerAzId.Replace("SAZ-", ""));
            nextNumber = lastNumber + 1;
        }

        return $"SAZ-{nextNumber}";
    }
}
