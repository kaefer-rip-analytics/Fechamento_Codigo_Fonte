using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace OrexApp.Infra.Migrations;

/// <inheritdoc />
public partial class _20261207190822_AdicionarAprovadorVersao : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "AprovadoresVersao",
            columns: table => new
            {
                Id = table.Column<long>(type: "bigint", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                VersaoId = table.Column<long>(type: "bigint", nullable: false),
                UsuarioId = table.Column<string>(type: "text", nullable: false),
                Nome = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: false),
                Login = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: false),
                Email = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: false),
                Funcao = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_AprovadoresVersao", x => x.Id);
                table.ForeignKey(
                    name: "FK_AprovadoresVersao_Users_UsuarioId",
                    column: x => x.UsuarioId,
                    principalTable: "Users",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Restrict);
                table.ForeignKey(
                    name: "FK_AprovadoresVersao_Versoes_VersaoId",
                    column: x => x.VersaoId,
                    principalTable: "Versoes",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Restrict);
            });

        migrationBuilder.CreateIndex(
            name: "IX_AprovadoresVersao_UsuarioId",
            table: "AprovadoresVersao",
            column: "UsuarioId");

        migrationBuilder.CreateIndex(
            name: "IX_AprovadoresVersao_VersaoId_UsuarioId",
            table: "AprovadoresVersao",
            columns: new[] { "VersaoId", "UsuarioId" },
            unique: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "AprovadoresVersao");
    }
}
