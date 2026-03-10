using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace StrikerAz.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddMatchListings : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "MatchListings",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    TeamId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CurrentPlayerCount = table.Column<int>(type: "int", nullable: false),
                    PreferredDays = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    PreferredTimes = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_MatchListings", x => x.Id);
                    table.ForeignKey(
                        name: "FK_MatchListings_Teams_TeamId",
                        column: x => x.TeamId,
                        principalTable: "Teams",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_MatchListings_TeamId",
                table: "MatchListings",
                column: "TeamId",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "MatchListings");
        }
    }
}
