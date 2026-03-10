using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace StrikerAz.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddRequiredPositionsToTeam : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "RequiredPositions",
                table: "Teams",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "RequiredPositions",
                table: "Teams");
        }
    }
}
