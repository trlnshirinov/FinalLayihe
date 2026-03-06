public record LoginResponse(
    string AccessToken,
    string RefreshToken,
    DateTime RefreshTokenExpiry
);
