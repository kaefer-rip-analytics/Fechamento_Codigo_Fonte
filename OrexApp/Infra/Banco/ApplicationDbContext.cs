using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

using OrexApp.Features.MantainHistory;
using OrexApp.Features.MantainUser.User;

namespace OrexApp.Infra.Banco;

public class ApplicationDbContext : IdentityDbContext<Users>
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
    {
        
    }

    public DbSet<Users> Users { get; set; }
    public DbSet<History> Histories { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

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
    }
}
