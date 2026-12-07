using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

using OrexApp.Features.MantainUser;
using OrexApp.Features.MantainUser.User;

namespace OrexApp.Infra.Banco;

public class ApplicationDbContext : IdentityDbContext<Users>
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
    {
        
    }

    public DbSet<Users> Users { get; set; }
    public DbSet<UserStatusHistory> UserStatusHistories { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<UserStatusHistory>(entity =>
        {
            entity.ToTable("UserStatusHistories");
            entity.HasKey(h => h.Id);

            entity.Property(h => h.UsuarioId).IsRequired();
            entity.Property(h => h.AdministradorId).IsRequired();
            entity.Property(h => h.Motivo).IsRequired().HasMaxLength(500);
            entity.Property(h => h.DataAlteracao).IsRequired();

            entity.HasIndex(h => new { h.UsuarioId, h.DataAlteracao });

            entity.HasOne<Users>()
                .WithMany()
                .HasForeignKey(h => h.UsuarioId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne<Users>()
                .WithMany()
                .HasForeignKey(h => h.AdministradorId)
                .OnDelete(DeleteBehavior.Restrict);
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
