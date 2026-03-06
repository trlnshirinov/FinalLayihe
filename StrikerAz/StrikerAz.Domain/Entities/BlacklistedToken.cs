public class BlacklistedToken
{
    public Guid Id { get; set; }
    public string Jti { get; set; } = string.Empty; // JWT "jti" claim
    public DateTime ExpiresAt { get; set; }
    public DateTime CreatedAt { get; set; }
}
