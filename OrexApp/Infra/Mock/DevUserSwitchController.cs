using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

using OrexApp.Features.MantainAuth.Login.DTOs.LoginResponse;
using OrexApp.Features.MantainUser.User;
using OrexApp.Infra.Identity;

namespace OrexApp.Infra.Mock;

// MOCK DE DESENVOLVIMENTO.
// Troca de usuário sem senha, para ver o sistema como ADMIN, ORCAMENTISTA, APROVADOR ou NAO_AUTORIZADO.
// Só responde em Development e com Demo:TrocaUsuario=true (variável Demo__TrocaUsuario); fora disso devolve 404.
// Para remover: apague a pasta Infra/Mock e a chamada marcada como MOCK no Program.cs.
[ApiController]
[AllowAnonymous]
[Route("api/dev")]
public class DevUserSwitchController : ControllerBase
{
    public sealed record DevUserResponse(string Id, string Nome, string Email, string? Funcao, IList<string> Roles);

    private readonly UserManager<Users> _userManager;
    private readonly IConfiguration _configuration;
    private readonly IHostEnvironment _environment;

    public DevUserSwitchController(
        UserManager<Users> userManager,
        IConfiguration configuration,
        IHostEnvironment environment)
    {
        _userManager = userManager;
        _configuration = configuration;
        _environment = environment;
    }

    private bool Habilitado =>
        _environment.IsDevelopment() && _configuration.GetValue<bool>("Demo:TrocaUsuario");

    [HttpGet("usuarios")]
    public async Task<ActionResult<IEnumerable<DevUserResponse>>> Usuarios()
    {
        if (!Habilitado)
        {
            return NotFound();
        }

        // Quem ainda deve trocar a senha temporária fica de fora: o token dele seria recusado.
        var usuarios = await _userManager.Users
            .AsNoTracking()
            .Where(user => user.Ativo && !user.DeveAlterarSenha)
            .OrderBy(user => user.Nome)
            .ToListAsync();

        var resposta = new List<DevUserResponse>();

        foreach (var user in usuarios)
        {
            var roles = await _userManager.GetRolesAsync(user);

            resposta.Add(new DevUserResponse(user.Id, user.Nome, user.Email ?? string.Empty, user.Funcao, roles));
        }

        return Ok(resposta);
    }

    [HttpPost("entrar/{userId}")]
    public async Task<ActionResult<LoginResponse>> Entrar(string userId)
    {
        if (!Habilitado)
        {
            return NotFound();
        }

        var user = await _userManager.FindByIdAsync(userId);

        if (user is null || !user.Ativo || user.DeveAlterarSenha)
        {
            return BadRequest(new { mensagem = "Usuário indisponível para troca em desenvolvimento." });
        }

        var roles = await _userManager.GetRolesAsync(user);

        return Ok(new LoginResponse(
            JwtTokenFactory.Criar(user, roles, _configuration),
            user.Id,
            user.Nome,
            user.Email ?? string.Empty,
            roles,
            user.DeveAlterarSenha));
    }
}
