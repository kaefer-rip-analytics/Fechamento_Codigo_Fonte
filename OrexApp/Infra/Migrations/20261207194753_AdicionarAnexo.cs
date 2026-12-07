using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace OrexApp.Infra.Migrations;

/// <inheritdoc />
public partial class _20261207194753_AdicionarAnexo : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "Anexos",
            columns: table => new
            {
                Id = table.Column<long>(type: "bigint", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                VersaoId = table.Column<long>(type: "bigint", nullable: false),
                NomeArquivo = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: false),
                Caminho = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: false),
                ContentType = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: false),
                TamanhoBytes = table.Column<long>(type: "bigint", nullable: false),
                DataCriacao = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Anexos", x => x.Id);
                table.ForeignKey(
                    name: "FK_Anexos_Versoes_VersaoId",
                    column: x => x.VersaoId,
                    principalTable: "Versoes",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Restrict);
            });

        migrationBuilder.CreateIndex(
            name: "IX_Anexos_VersaoId",
            table: "Anexos",
            column: "VersaoId");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "Anexos");
    }
}
