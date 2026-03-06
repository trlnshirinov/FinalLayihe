public interface ITokenService
{
    string GenerateJwtToken(User user);
    string GenerateRefreshToken();
    string? GetJtiFromToken(string token);
}