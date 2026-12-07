using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace OrexApp.Infra.Migrations;

/// <inheritdoc />
public partial class _20261204212950_AdicionarHistoricoStatusUsuario : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "UserStatusHistories",
            columns: table => new
            {
                Id = table.Column<long>(type: "bigint", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                UsuarioId = table.Column<string>(type: "text", nullable: false),
                AdministradorId = table.Column<string>(type: "text", nullable: false),
                AtivoAnterior = table.Column<bool>(type: "boolean", nullable: false),
                AtivoNovo = table.Column<bool>(type: "boolean", nullable: false),
                Motivo = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: false),
                DataAlteracao = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_UserStatusHistories", x => x.Id);
                table.ForeignKey(
                    name: "FK_UserStatusHistories_Users_AdministradorId",
                    column: x => x.AdministradorId,
                    principalTable: "Users",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Restrict);
                table.ForeignKey(
                    name: "FK_UserStatusHistories_Users_UsuarioId",
                    column: x => x.UsuarioId,
                    principalTable: "Users",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Restrict);
            });

        migrationBuilder.CreateIndex(
            name: "IX_UserStatusHistories_AdministradorId",
            table: "UserStatusHistories",
            column: "AdministradorId");

        migrationBuilder.CreateIndex(
            name: "IX_UserStatusHistories_UsuarioId_DataAlteracao",
            table: "UserStatusHistories",
            columns: new[] { "UsuarioId", "DataAlteracao" });
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "UserStatusHistories");
    }
}
