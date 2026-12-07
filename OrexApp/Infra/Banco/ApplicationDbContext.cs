using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

using OrexApp.Features.MantainHistory;
using OrexApp.Features.MantainUser.User;
using OrexApp.Features.MantainApproval;

namespace OrexApp.Infra.Banco;

public class ApplicationDbContext : IdentityDbContext<Users>
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
    {
        
    }

    public DbSet<Users> Users { get; set; }
    public DbSet<History> Histories { get; set; }
    public DbSet<Approval> Aprovacoes { get; set; }
    public DbSet<Versao> Versoes { get; set; }
    public DbSet<AprovadorVersao> AprovadoresVersao { get; set; }
    public DbSet<Decisao> Decisoes { get; set; }
    public DbSet<Anexo> Anexos { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Approval>(entity =>
        {
            entity.ToTable("Approvals");
            entity.HasKey(a => a.Id);

            entity.Property(a => a.Numero)
                .IsRequired().HasMaxLength(50);

            entity.Property(a => a.CodigoProposta)
                .IsRequired().HasMaxLength(100);

            entity.Property(a => a.Numero)
                .IsRequired()
                .HasMaxLength(50)
                .HasDefaultValueSql("nextval('\"ApprovalNumberSequence\"')::text")
                .HasSentinel(string.Empty)
                .ValueGeneratedOnAdd();

            entity.HasIndex(a => a.Numero).IsUnique();

            entity.HasIndex(a => a.RevisaoCrmId).IsUnique();

            entity.HasOne(a => a.Orcamentista)
                .WithMany()
                .HasForeignKey(a => a.OrcamentistaId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasMany(a => a.Versoes)
                .WithOne(v => v.Aprovacao)
                .HasForeignKey(v => v.AprovacaoId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<History>(entity =>
        {
            // Nome temporário para preservar a tabela existente.
            entity.ToTable("Histories");

            entity.HasKey(h => h.Id);

            entity.Property(h => h.Entidade)
                .IsRequired().HasMaxLength(100);

            entity.Property(h => h.RegistroId)
                .IsRequired().HasMaxLength(450);

            entity.Property(h => h.Acao)
                .IsRequired().HasMaxLength(100);

            entity.Property(h => h.MetodoHttp).HasMaxLength(10);
            entity.Property(h => h.Rota).HasMaxLength(1000);
            entity.Property(h => h.CorrelationId).HasMaxLength(100);
            entity.Property(h => h.Motivo).HasMaxLength(500);

            entity.HasOne(h => h.Responsavel)
                .WithMany()
                .HasForeignKey(h => h.ResponsavelId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasIndex(h => new
            {
                h.Entidade,
                h.RegistroId,
                h.DataEvento
            });
        });

        modelBuilder.Entity<Users>(entity =>
        {
            entity.ToTable("Users");

            entity.Property(user => user.Nome)
                .IsRequired()
                .HasMaxLength(100);

            entity.Property(user => user.Ativo)
                .IsRequired()
                .HasDefaultValue(true);

            entity.Property(user => user.DtCadastro)
                .HasDefaultValueSql("CURRENT_TIMESTAMP");

            entity.Property(user => user.DtAtualizacao)
                .IsRequired(false);
        });

        modelBuilder.Entity<Versao>(entity =>
        {
            entity.ToTable("Versoes");
            entity.HasKey(v => v.Id);

            entity.HasIndex(v => new { v.AprovacaoId, v.Numero })
                .IsUnique();

            entity.Property(v => v.Status)
                .HasConversion<string>()
                .HasMaxLength(30)
                .IsRequired();

            entity.Property(v => v.OrcamentoJson)
                .HasColumnType("jsonb")
                .IsRequired();

            entity.Property(v => v.ParametrosJson)
                .HasColumnType("jsonb");

            entity.Property(v => v.MotivoCancelamento)
                .HasMaxLength(500);

            entity.Property(v => v.DataCriacao)
                .IsRequired();
        });

        modelBuilder.Entity<AprovadorVersao>(entity =>
        {
            entity.ToTable("AprovadoresVersao");
            entity.HasKey(a => a.Id);

            entity.Property(a => a.Nome)
                .IsRequired().HasMaxLength(256);

            entity.Property(a => a.Login)
                .IsRequired().HasMaxLength(256);

            entity.Property(a => a.Email)
                .IsRequired().HasMaxLength(256);

            entity.Property(a => a.Funcao)
                .IsRequired().HasMaxLength(256);

            entity.HasIndex(a => new { a.VersaoId, a.UsuarioId })
                .IsUnique();

            entity.HasOne(a => a.Versao)
                .WithMany(v => v.Aprovadores)
                .HasForeignKey(a => a.VersaoId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(a => a.Usuario)
                .WithMany()
                .HasForeignKey(a => a.UsuarioId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Decisao>(entity =>
        {
            entity.ToTable("Decisoes");
            entity.HasKey(d => d.Id);

            entity.Property(d => d.Status)
                .HasConversion<string>()
                .HasMaxLength(20)
                .IsRequired();

            entity.HasOne(d => d.AprovadorVersao)
                .WithOne(a => a.Decisao)
                .HasForeignKey<Decisao>(d => d.AprovadorVersaoId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Anexo>(entity =>
        {
            entity.ToTable("Anexos");
            entity.HasKey(a => a.Id);

            entity.Property(a => a.NomeArquivo)
                .IsRequired().HasMaxLength(255);

            entity.Property(a => a.Caminho)
                .IsRequired().HasMaxLength(1000);

            entity.Property(a => a.ContentType)
                .IsRequired().HasMaxLength(255);

            entity.HasOne(a => a.Versao)
                .WithMany(v => v.Anexos)
                .HasForeignKey(a => a.VersaoId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<IdentityRole>()
            .ToTable("Roles");

        modelBuilder.Entity<IdentityUserRole<string>>()
            .ToTable("UserRoles");

        modelBuilder.Entity<IdentityUserClaim<string>>()
            .ToTable("UserClaims");

        modelBuilder.Entity<IdentityUserLogin<string>>()
            .ToTable("UserLogins");

        modelBuilder.Entity<IdentityRoleClaim<string>>()
            .ToTable("RoleClaims");

        modelBuilder.Entity<IdentityUserToken<string>>()
            .ToTable("UserTokens");

        modelBuilder.HasSequence<long>("ApprovalNumberSequence")
            .StartsAt(1)
            .IncrementsBy(1);

    }
}
