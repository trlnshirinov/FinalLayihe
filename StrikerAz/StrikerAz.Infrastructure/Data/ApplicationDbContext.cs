using Microsoft.AspNetCore.Identity.Data;
using Microsoft.EntityFrameworkCore;
using StrikerAz.Domain.Entities;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<User> Users { get; set; }
    public DbSet<Team> Teams { get; set; }
    public DbSet<TeamMember> TeamMembers { get; set; }
    public DbSet<JoinRequest> JoinRequests { get; set; }
    public DbSet<Notification> Notifications { get; set; }
    public DbSet<RefreshToken> RefreshTokens { get; set; }
    public DbSet<EmailVerificationToken> EmailVerificationTokens { get; set; }
    public DbSet<BlacklistedToken> BlacklistedTokens { get; set; }
    public DbSet<MatchRequest> MatchRequests { get; set; }
    public DbSet<MatchListing> MatchListings { get; set; }
    public DbSet<PlayerRating> PlayerRatings { get; set; }
    public DbSet<CarouselItem> CarouselItems { get; set; }
    public DbSet<Report> Reports { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // User Configuration
        modelBuilder.Entity<User>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.Email).IsUnique();
            entity.HasIndex(e => e.StrikerAzId).IsUnique();
            entity.Property(e => e.FullName).IsRequired().HasMaxLength(200);
            entity.Property(e => e.Email).IsRequired().HasMaxLength(255);
            entity.Property(e => e.StrikerAzId).IsRequired().HasMaxLength(20);
            entity.Property(e => e.Role).IsRequired().HasMaxLength(50).HasDefaultValue("User");
        });

        // Team Configuration
        modelBuilder.Entity<Team>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.Name).IsUnique();
            entity.Property(e => e.Name).IsRequired().HasMaxLength(200);
            entity.Property(e => e.Description).HasMaxLength(1000);
            
            // Map RequiredPositions dictionary to a JSON string column
            entity.Property(e => e.RequiredPositions)
                .HasConversion(
                    v => System.Text.Json.JsonSerializer.Serialize(v, (System.Text.Json.JsonSerializerOptions)null),
                    v => System.Text.Json.JsonSerializer.Deserialize<Dictionary<string, int>>(v, (System.Text.Json.JsonSerializerOptions)null) ?? new Dictionary<string, int>()
                );

            entity.HasOne(e => e.Captain)
                .WithMany(u => u.CaptainedTeams)
                .HasForeignKey(e => e.CaptainId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // TeamMember Configuration (Composite Key)
        modelBuilder.Entity<TeamMember>(entity =>
        {
            entity.HasKey(e => new { e.TeamId, e.UserId });

            entity.HasOne(e => e.Team)
                .WithMany(t => t.Members)
                .HasForeignKey(e => e.TeamId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(e => e.User)
                .WithMany(u => u.TeamMemberships)
                .HasForeignKey(e => e.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.Property(e => e.Position).IsRequired().HasMaxLength(50);
        });

        // JoinRequest Configuration
        modelBuilder.Entity<JoinRequest>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Status).IsRequired().HasMaxLength(20);
            entity.Property(e => e.Position).IsRequired().HasMaxLength(50);

            entity.HasOne(e => e.Team)
                .WithMany(t => t.JoinRequests)
                .HasForeignKey(e => e.TeamId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(e => e.User)
                .WithMany(u => u.JoinRequests)
                .HasForeignKey(e => e.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // Notification Configuration
        modelBuilder.Entity<Notification>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Message).IsRequired().HasMaxLength(500);

            entity.HasOne(e => e.Recipient)
                .WithMany(u => u.Notifications)
                .HasForeignKey(e => e.RecipientUserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // RefreshToken Configuration
        modelBuilder.Entity<RefreshToken>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.Token).IsUnique();
            entity.Property(e => e.Token).IsRequired().HasMaxLength(512);

            entity.HasOne(e => e.User)
                .WithMany()
                .HasForeignKey(e => e.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // EmailVerificationToken Configuration
        modelBuilder.Entity<EmailVerificationToken>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.Token).IsUnique();
            entity.Property(e => e.Token).IsRequired().HasMaxLength(512);

            entity.HasOne(e => e.User)
                .WithMany()
                .HasForeignKey(e => e.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // BlacklistedToken Configuration
        modelBuilder.Entity<BlacklistedToken>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.Jti).IsUnique();
            entity.Property(e => e.Jti).IsRequired().HasMaxLength(100);
        });

        // MatchRequest Configuration
        modelBuilder.Entity<StrikerAz.Domain.Entities.MatchRequest>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Location).IsRequired().HasMaxLength(255);
            entity.Property(e => e.Message).HasMaxLength(1000);
            entity.Property(e => e.Status).IsRequired().HasMaxLength(20);

            entity.HasOne(e => e.RequesterTeam)
                .WithMany(t => t.SentMatchRequests)
                .HasForeignKey(e => e.RequesterTeamId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(e => e.TargetTeam)
                .WithMany(t => t.ReceivedMatchRequests)
                .HasForeignKey(e => e.TargetTeamId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // MatchListing Configuration
        modelBuilder.Entity<MatchListing>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.PreferredDays).HasMaxLength(200);
            entity.Property(e => e.PreferredTimes).HasMaxLength(200);

            entity.HasOne(e => e.Team)
                .WithMany()
                .HasForeignKey(e => e.TeamId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasIndex(e => e.TeamId).IsUnique(); // one listing per team
        });

        // PlayerRating Configuration
        modelBuilder.Entity<PlayerRating>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.RatingValue).IsRequired();

            entity.HasOne(e => e.Rater)
                .WithMany(u => u.RatingsGiven)
                .HasForeignKey(e => e.RaterId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(e => e.Ratee)
                .WithMany(u => u.RatingsReceived)
                .HasForeignKey(e => e.RateeId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // Report Configuration
        modelBuilder.Entity<Report>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Reason).IsRequired().HasMaxLength(1000);
            entity.Property(e => e.Status).IsRequired().HasMaxLength(50).HasDefaultValue("Pending");

            entity.HasOne(e => e.ReporterUser)
                .WithMany()
                .HasForeignKey(e => e.ReporterUserId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(e => e.ReportedUser)
                .WithMany()
                .HasForeignKey(e => e.ReportedUserId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(e => e.ReportedTeam)
                .WithMany()
                .HasForeignKey(e => e.ReportedTeamId)
                .OnDelete(DeleteBehavior.Restrict);
        });
    }
}
