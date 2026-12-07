using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace OrexApp.Infra.Migrations;

/// <inheritdoc />
public partial class _20261207193605_AdicionarDecisao : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "Decisoes",
            columns: table => new
            {
                Id = table.Column<long>(type: "bigint", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                AprovadorVersaoId = table.Column<long>(type: "bigint", nullable: false),
                Status = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                Comentario = table.Column<string>(type: "text", nullable: true),
                DataDecisao = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Decisoes", x => x.Id);
                table.ForeignKey(
                    name: "FK_Decisoes_AprovadoresVersao_AprovadorVersaoId",
                    column: x => x.AprovadorVersaoId,
                    principalTable: "AprovadoresVersao",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Restrict);
            });

        migrationBuilder.CreateIndex(
            name: "IX_Decisoes_AprovadorVersaoId",
            table: "Decisoes",
            column: "AprovadorVersaoId",
            unique: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "Decisoes");
    }
}
