using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

using OrexApp.Features.MantainUser.User;

namespace OrexApp.Infra.Banco;

public class ApplicationDbContext : IdentityDbContext<Users>
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
    {
        
    }

    public DbSet<Users> Users { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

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
