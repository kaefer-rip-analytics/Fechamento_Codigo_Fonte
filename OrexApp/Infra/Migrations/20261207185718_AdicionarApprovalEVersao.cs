using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace OrexApp.Infra.Migrations;

/// <inheritdoc />
public partial class _20261207185718_AdicionarApprovalEVersao : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "Approvals",
            columns: table => new
            {
                Id = table.Column<long>(type: "bigint", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                Numero = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                OportunidadeCrmId = table.Column<Guid>(type: "uuid", nullable: false),
                RevisaoCrmId = table.Column<Guid>(type: "uuid", nullable: false),
                CodigoProposta = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                Revisao = table.Column<int>(type: "integer", nullable: false),
                OrcamentistaId = table.Column<string>(type: "text", nullable: false),
                Encerrada = table.Column<bool>(type: "boolean", nullable: false),
                DataCriacao = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                DataEncerramento = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Approvals", x => x.Id);
                table.ForeignKey(
                    name: "FK_Approvals_Users_OrcamentistaId",
                    column: x => x.OrcamentistaId,
                    principalTable: "Users",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Restrict);
            });

        migrationBuilder.CreateTable(
            name: "Versoes",
            columns: table => new
            {
                Id = table.Column<long>(type: "bigint", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                AprovacaoId = table.Column<long>(type: "bigint", nullable: false),
                Numero = table.Column<int>(type: "integer", nullable: false),
                Status = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                OrcamentoJson = table.Column<string>(type: "jsonb", nullable: false),
                ParametrosJson = table.Column<string>(type: "jsonb", nullable: true),
                QuantidadeMinimaAprovadores = table.Column<int>(type: "integer", nullable: false),
                Comparativo = table.Column<string>(type: "text", nullable: true),
                Premissas = table.Column<string>(type: "text", nullable: true),
                Observacoes = table.Column<string>(type: "text", nullable: true),
                MotivoCancelamento = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                DataCriacao = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                DataEnvio = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                DataEncerramento = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Versoes", x => x.Id);
                table.ForeignKey(
                    name: "FK_Versoes_Approvals_AprovacaoId",
                    column: x => x.AprovacaoId,
                    principalTable: "Approvals",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Restrict);
            });

        migrationBuilder.CreateIndex(
            name: "IX_Approvals_Numero",
            table: "Approvals",
            column: "Numero",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_Approvals_OrcamentistaId",
            table: "Approvals",
            column: "OrcamentistaId");

        migrationBuilder.CreateIndex(
            name: "IX_Approvals_RevisaoCrmId",
            table: "Approvals",
            column: "RevisaoCrmId",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_Versoes_AprovacaoId_Numero",
            table: "Versoes",
            columns: new[] { "AprovacaoId", "Numero" },
            unique: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "Versoes");

        migrationBuilder.DropTable(
            name: "Approvals");
    }
}
