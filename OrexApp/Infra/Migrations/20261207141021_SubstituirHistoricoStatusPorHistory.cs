using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace OrexApp.Infra.Migrations;

/// <inheritdoc />
public partial class _20261207141021_SubstituirHistoricoStatusPorHistory : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "UserStatusHistories");

        migrationBuilder.CreateTable(
            name: "Histories",
            columns: table => new
            {
                Id = table.Column<long>(type: "bigint", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                ResponsavelId = table.Column<string>(type: "text", nullable: false),
                Entidade = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                RegistroId = table.Column<string>(type: "character varying(450)", maxLength: 450, nullable: false),
                Acao = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                MetodoHttp = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: true),
                Rota = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                CorrelationId = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                ValoresAnteriores = table.Column<string>(type: "text", nullable: true),
                ValoresNovos = table.Column<string>(type: "text", nullable: true),
                Motivo = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                DataEvento = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Histories", x => x.Id);
                table.ForeignKey(
                    name: "FK_Histories_Users_ResponsavelId",
                    column: x => x.ResponsavelId,
                    principalTable: "Users",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Restrict);
            });

        migrationBuilder.CreateIndex(
            name: "IX_Histories_Entidade_RegistroId_DataEvento",
            table: "Histories",
            columns: new[] { "Entidade", "RegistroId", "DataEvento" });

        migrationBuilder.CreateIndex(
            name: "IX_Histories_ResponsavelId",
            table: "Histories",
            column: "ResponsavelId");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "Histories");

        migrationBuilder.CreateTable(
            name: "UserStatusHistories",
            columns: table => new
            {
                Id = table.Column<long>(type: "bigint", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                AdministradorId = table.Column<string>(type: "text", nullable: false),
                AtivoAnterior = table.Column<bool>(type: "boolean", nullable: false),
                AtivoNovo = table.Column<bool>(type: "boolean", nullable: false),
                DataAlteracao = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                Motivo = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: false),
                UsuarioId = table.Column<string>(type: "text", nullable: false)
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
}
