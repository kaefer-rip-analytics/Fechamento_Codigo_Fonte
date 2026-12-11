using Microsoft.AspNetCore.Identity;
using OrexApp.Features.MantainUser.Roles;
using OrexApp.Features.MantainUser.User;

namespace OrexApp.Infra.Mock;

// MOCK DE DESENVOLVIMENTO.
// Cria no banco os usuários fictícios usados nas telas de demonstração.
// Roda só em Development e com Demo:SeedUsuarios=true (variável Demo__SeedUsuarios).
// Para remover: apague a pasta Infra/Mock e a chamada marcada como MOCK no Program.cs.
public static class DemoUserSeed
{
    private sealed record DemoUser(string Nome, string Email, string Funcao, UserRoles Perfil);

    private static readonly DemoUser[] Usuarios =
    [
        new("Carlos Silva", "carlos@example.com", "Diretor Operacional", UserRoles.APROVADOR),
        new("Ana Souza", "ana@example.com", "Gerente Financeira", UserRoles.APROVADOR),
        new("Roberto Mendes", "roberto@example.com", "Head de Engenharia", UserRoles.APROVADOR),
        new("Fernanda Lima", "fernanda@example.com", "Controladoria", UserRoles.APROVADOR),
        new("Paulo Ribeiro", "paulo@example.com", "COO", UserRoles.APROVADOR),
        new("Juliana Costa", "juliana@example.com", "Gerente Comercial", UserRoles.APROVADOR),
        new("Administrador Demonstrativo", "admin.demo@example.com", "Administrador do OREX", UserRoles.ADMIN),
        new("Orçamentista Demonstrativo", "orcamentista@example.com", "Orçamentista", UserRoles.ORCAMENTISTA),
        new("Beatriz Almeida", "beatriz@example.com", "Orçamentista", UserRoles.ORCAMENTISTA),
        // Usuário recém-chegado do AD: tem acesso, mas aguarda o Administrador definir o perfil.
        new("Marcos Oliveira", "marcos@example.com", "Analista de Suprimentos", UserRoles.NAO_AUTORIZADO),
    ];

    public static async Task SeedAsync(IServiceProvider services)
    {
        using var scope = services.CreateScope();

        var configuration = scope.ServiceProvider.GetRequiredService<IConfiguration>();
        var environment = scope.ServiceProvider.GetRequiredService<IHostEnvironment>();

        if (!environment.IsDevelopment() || !configuration.GetValue<bool>("Demo:SeedUsuarios"))
        {
            return;
        }

        var senha = configuration["Demo:SenhaUsuarios"];

        if (string.IsNullOrWhiteSpace(senha))
        {
            throw new InvalidOperationException(
                "Demo:SenhaUsuarios não foi configurada (necessária com Demo:SeedUsuarios=true).");
        }

        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<Users>>();

        foreach (var demo in Usuarios)
        {
            if (await userManager.FindByEmailAsync(demo.Email) is not null)
            {
                continue;
            }

            var user = new Users
            {
                UserName = demo.Email,
                Email = demo.Email,
                EmailConfirmed = true,
                Nome = demo.Nome,
                Funcao = demo.Funcao,
                Ativo = true,
                DeveAlterarSenha = false,
                DtCadastro = DateTime.UtcNow
            };

            var resultado = await userManager.CreateAsync(user, senha);

            if (resultado.Succeeded)
            {
                resultado = await userManager.AddToRoleAsync(user, demo.Perfil.ToString());
            }

            if (!resultado.Succeeded)
            {
                throw new InvalidOperationException(
                    $"Seed de demonstração ({demo.Email}): " +
                    string.Join("; ", resultado.Errors.Select(error => error.Description)));
            }
        }
    }
}
