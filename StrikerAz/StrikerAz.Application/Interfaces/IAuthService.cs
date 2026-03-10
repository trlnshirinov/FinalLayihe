public interface IAuthService
{
    Task<RegisterUserResponse> RegisterAsync(RegisterUserRequest request);
    Task<LoginResponse> LoginAsync(LoginRequest request);
    Task ForgotPasswordAsync(ForgotPasswordRequest request);
    Task VerifyEmailAsync(string token);
    Task<LoginResponse> RefreshAsync(RefreshTokenRequest request);
    Task LogoutAsync(Guid userId, string refreshToken, string accessTokenJti);
}