using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace OrexApp.Infra.Migrations;

/// <inheritdoc />
public partial class _20261207203551_AdicionarSequenciaNumeroApproval : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateSequence(
            name: "ApprovalNumberSequence");

        migrationBuilder.AlterColumn<string>(
            name: "Numero",
            table: "Approvals",
            type: "character varying(50)",
            maxLength: 50,
            nullable: false,
            defaultValueSql: "nextval('\"ApprovalNumberSequence\"')::text",
            oldClrType: typeof(string),
            oldType: "character varying(50)",
            oldMaxLength: 50);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AlterColumn<string>(
            name: "Numero",
            table: "Approvals",
            type: "character varying(50)",
            maxLength: 50,
            nullable: false,
            oldClrType: typeof(string),
            oldType: "character varying(50)",
            oldMaxLength: 50,
            oldDefaultValueSql: "nextval('\"ApprovalNumberSequence\"')::text");

        migrationBuilder.DropSequence(
            name: "ApprovalNumberSequence");
    }
}
