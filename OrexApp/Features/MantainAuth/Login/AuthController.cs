using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.IdentityModel.Tokens;

using OrexApp.Features.MantainAuth.Login.DTOs.LoginRequest;
using OrexApp.Features.MantainAuth.Login.DTOs.LoginResponse;
using OrexApp.Features.MantainUser.User;
using OrexApp.Features.MantainAuth.Login.DTOs;
using OrexApp.Infra.Banco;

namespace OrexApp.Features.MantainAuth.Login.AuthController;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly UserManager<Users> _userManager;
    private readonly SignInManager<Users> _signInManager;
    private readonly IConfiguration _configuration;

    public AuthController(
        UserManager<Users> userManager,
        SignInManager<Users> signInManager,
        IConfiguration configuration)
    {
        _userManager = userManager;
        _signInManager = signInManager;
        _configuration = configuration;
    }

    [AllowAnonymous]
    [EnableRateLimiting("Login")]
    [HttpPost("login")]
    public async Task<ActionResult> Login(
        [FromBody] LoginRequest request)
    {
        var user = await _userManager.FindByEmailAsync(request.Email);

        if (user is null || !user.Ativo)
        {
            return Unauthorized(new
            {
                mensagem = "E-mail ou senha inválidos."
            });
        }

        var resultado = await _signInManager.CheckPasswordSignInAsync(user, request.Password, lockoutOnFailure: true);

        if (!resultado.Succeeded)
        {
            return Unauthorized(new
            {
                mensagem = "E-mail ou senha inválidos."
            });
        }

        var roles = await _userManager.GetRolesAsync(user);

        var token = CriarToken(user, roles);

        return Ok(new LoginResponse(
            token,
            user.Id,
            user.Nome,
            user.Email ?? string.Empty,
            roles,
            user.DeveAlterarSenha));
    }

    private string CriarToken(Users user, IList<string> roles)
    {
        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Id),

            new(JwtRegisteredClaimNames.Email, user.Email ?? string.Empty),

            new(ClaimTypes.Name, user.UserName ?? user.Email ?? user.Id)
        };

        foreach (var role in roles)
        {
            claims.Add(new Claim(ClaimTypes.Role, role));
        }

        var jwtKey = _configuration["Jwt:Key"];

        if (string.IsNullOrWhiteSpace(jwtKey))
        {
            throw new InvalidOperationException("Jwt:Key não foi configurada.");
        }

        var signingKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey));

        var credentials = new SigningCredentials(signingKey, SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            issuer: _configuration["Jwt:Issuer"] ?? "OrexApp",
            audience: _configuration["Jwt:Audience"] ?? "OrexFront",
            claims: claims,
            expires: DateTime.UtcNow.AddHours(2),
            signingCredentials: credentials);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    [Authorize]
    [HttpPost("alterar-senha")]
    public async Task<IActionResult> AlterarSenha(
        [FromBody] ChangePasswordRequest request,
        [FromServices] ApplicationDbContext dbContext)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrWhiteSpace(userId))
            return Unauthorized();

        var user = await _userManager.FindByIdAsync(userId);

        if (user is null || !user.Ativo)
            return Unauthorized();

        if (request.SenhaAtual == request.NovaSenha)
            return BadRequest(new
            {
                mensagem = "A nova senha deve ser diferente da senha atual."
            });

        await using var transacao =
            await dbContext.Database.BeginTransactionAsync();

        var resultado = await _userManager.ChangePasswordAsync(
            user, request.SenhaAtual, request.NovaSenha);

        if (!resultado.Succeeded)
            return BadRequest(new
            {
                mensagem = string.Join("; ",
                    resultado.Errors.Select(e => e.Description))
            });

        user.DeveAlterarSenha = false;

        var atualizacao = await _userManager.UpdateAsync(user);

        if (!atualizacao.Succeeded)
            return BadRequest(new
            {
                mensagem = string.Join("; ",
                    atualizacao.Errors.Select(e => e.Description))
            });

        await transacao.CommitAsync();

        return Ok(new { mensagem = "Senha alterada com sucesso." });
    }
}