using OrexApp.Features.MantainUser.DTOs.UpdateUserRequest;
using OrexApp.Features.MantainUser.DTOs.CreateUserRequest;
using OrexApp.Features.MantainUser.DTOs.UserResponse;
using OrexApp.Features.MantainUser.User;
using System.Text.Json;
using OrexApp.Features.MantainHistory;
using OrexApp.Features.MantainUser.IUserService;
using OrexApp.Infra.Banco;

using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using OrexApp.Features.MantainUser.Roles;

namespace OrexApp.Features.MantainUser.UserService
{
    public class UserService : IUsersService
    {
        private readonly UserManager<Users> _userManager;

        private readonly ApplicationDbContext _dbContext;

        private async Task ValidarUltimoAdministradorAsync(Users user)
        {
            if (!user.Ativo ||
                !await _userManager.IsInRoleAsync(user, "ADMIN"))
                return;

            var administradores = await _userManager.GetUsersInRoleAsync("ADMIN");

            if (!administradores.Any(a => a.Ativo && a.Id != user.Id))
            {
                throw new InvalidOperationException(
                    "Não é permitido desativar ou retirar o perfil do último Administrador ativo.");
            }
        }

        public UserService(
            UserManager<Users> userManager,
            ApplicationDbContext dbContext)
        {
            _userManager = userManager;
            _dbContext = dbContext;
        }

        public async Task<List<UsersResponse>> GetAll()
        {
            var users = await _userManager.Users.ToListAsync();

            var response = new List<UsersResponse>();

            foreach (var user in users)
            {
                var roles = await _userManager.GetRolesAsync(user);

                response.Add(UsersResponse.From(user, roles));
            }

            return response;
        }

        public async Task<UsersResponse?> GetById(string id)
        {
            var user = await _userManager.FindByIdAsync(id);

            if (user is null)
            {
                throw new KeyNotFoundException(
                    $"Usuário com ID {id} não encontrado.");
            }

            var roles = await _userManager.GetRolesAsync(user);

            return UsersResponse.From(user, roles);
        }

        public async Task<UsersResponse> CreateAsync(CreateUsersRequest request, string adminId)
        {

            await using var transacao = await _dbContext.Database.BeginTransactionAsync();

            var user = new Users
            {
                UserName = request.Email.Trim(),
                Email = request.Email.Trim(),
                Nome = request.Nome.Trim(),
                Funcao = request.Funcao,
                Ativo = request.Ativo,
                DeveAlterarSenha = true,
                DtCadastro = DateTime.UtcNow
            };

            var resultado = await _userManager.CreateAsync(user, request.Password);

            if (!resultado.Succeeded)
            {
                throw new InvalidOperationException(string.Join("; ", resultado.Errors.Select(e => e.Description)));
            }

            var perfil = (request.Role ?? throw new InvalidOperationException("Informe o perfil.")).ToString();
            var resultadoPerfil = await _userManager.AddToRoleAsync(user, perfil);

            if (!resultadoPerfil.Succeeded)
            {
                var exclusao = await _userManager.DeleteAsync(user);

                var erros = resultadoPerfil.Errors.Select(e => e.Description);

                if (!exclusao.Succeeded)
                    erros = erros.Concat(exclusao.Errors.Select(e => e.Description));

                throw new InvalidOperationException(string.Join("; ", erros));
            }

            _dbContext.Histories.Add(new History
            {
                ResponsavelId = adminId,
                Entidade = "Users",
                RegistroId = user.Id,
                Acao = "CRIADO",
                ValoresNovos = JsonSerializer.Serialize(new
                {
                    user.Nome,
                    user.Email,
                    user.Funcao,
                    user.Ativo,
                    Perfil = new [] { perfil }
                }),
                DataEvento = DateTime.UtcNow
            });

            await _dbContext.SaveChangesAsync();
            await transacao.CommitAsync();

            return UsersResponse.From(user, new List<string> { perfil });
        }

        public async Task<UsersResponse?> UpdateAsync(string id, UpdateUsersRequest request, string adminId)
        {
            var user = await _userManager.FindByIdAsync(id);
            if (user == null)
            {
                throw new KeyNotFoundException($"Usuário com ID {id} não encontrado.");
            }

            if (request.Ativo != user.Ativo)
            {
                throw new InvalidOperationException(
                    "Utilize a operação de desativação ou reativação, informando o motivo.");
            }

            var perfilSolicitado = request.Role ?? throw new InvalidOperationException("Informe o perfil.");

            var ehAdministrador = await _userManager.IsInRoleAsync(user, "ADMIN");

            if (id == adminId && ehAdministrador && (!request.Ativo || perfilSolicitado != UserRoles.ADMIN))
            {
                throw new InvalidOperationException("Você não pode desativar sua própria conta nem retirar seu perfil de Administrador.");
            }

            if (!request.Ativo || perfilSolicitado != UserRoles.ADMIN)
            {
                await ValidarUltimoAdministradorAsync(user);
            }

            await using var transacao = await _dbContext.Database.BeginTransactionAsync();

            var roles = await _userManager.GetRolesAsync(user);
            var perfilAnterior = roles.OrderBy(role => role).ToArray();

            var dadosAnteriores = JsonSerializer.Serialize(new
            {
                user.Nome,
                user.Email,
                user.Funcao
            });

            user.Nome = request.Nome.Trim();
            user.Email = request.Email.Trim();
            user.UserName = user.Email;
            user.Funcao = request.Funcao.Trim();
            user.DtAtualizacao = DateTime.UtcNow;

            var resultado = await _userManager.UpdateAsync(user);

            if (!resultado.Succeeded)
            {
                throw new InvalidOperationException(string.Join("; ", resultado.Errors.Select(e => e.Description)));
            }

            var perfilNovo = perfilSolicitado.ToString();
            var perfilAlterado = roles.Count != 1 || !roles.Contains(perfilNovo);

            if (perfilAlterado)
            {
                if (roles.Count > 0)
                {
                    var remocao = await _userManager.RemoveFromRolesAsync(user, roles);

                    if (!remocao.Succeeded)
                    {
                        throw new InvalidOperationException(
                            string.Join("; ", remocao.Errors.Select(e => e.Description)));
                    }
                }

                var atribuicao = await _userManager.AddToRoleAsync(user, perfilNovo);

                if (!atribuicao.Succeeded)
                {
                    throw new InvalidOperationException(
                        string.Join("; ", atribuicao.Errors.Select(e => e.Description)));
                }
            }

            var dadosNovos = JsonSerializer.Serialize(new
            {
                user.Nome,
                user.Email,
                user.Funcao
            });

            if (dadosAnteriores != dadosNovos)
            {
                _dbContext.Histories.Add(new History
                {
                    ResponsavelId = adminId,
                    Entidade = "Users",
                    RegistroId = user.Id,
                    Acao = "DADOS_ALTERADOS",
                    ValoresAnteriores = dadosAnteriores,
                    ValoresNovos = dadosNovos,
                    DataEvento = DateTime.UtcNow
                });
            }

            if (perfilAlterado)
            {
                _dbContext.Histories.Add(new History
                {
                    ResponsavelId = adminId,
                    Entidade = "Users",
                    RegistroId = user.Id,
                    Acao = "PERFIL_ALTERADO",
                    ValoresAnteriores = JsonSerializer.Serialize(new
                    {
                        Perfil = perfilAnterior
                    }),
                    ValoresNovos = JsonSerializer.Serialize(new
                    {
                        Perfil = new[] { perfilNovo }
                    }),
                    DataEvento = DateTime.UtcNow
                });
            }

            await _dbContext.SaveChangesAsync();
            await transacao.CommitAsync();

            return UsersResponse.From(user, new List<string> { perfilNovo });
        }

        public async Task<bool> ChangeStatusAsync(string id, string adminId, bool novoStatus, string motivo)
        {
            var user = await _userManager.FindByIdAsync(id);
            
            if (user == null)
            {
                return false;
            }

            if (user.Ativo == novoStatus)
            {
                throw new InvalidOperationException(
                    novoStatus
                        ? "O usuário já está ativo."
                        : "O usuário já está desativado.");
            }

            if (string.IsNullOrWhiteSpace(motivo) || motivo.Trim().Length > 500)
            {
                throw new InvalidOperationException("Informe um motivo com até 500 caracteres.");
            }

            await using var transacao = await _dbContext.Database.BeginTransactionAsync();

            var ativoAnterior = user.Ativo;

            if (!novoStatus)
            {
                if (id == adminId)
                {
                    throw new InvalidOperationException("Você não pode desativar sua própria conta.");
                }

                await ValidarUltimoAdministradorAsync(user);
            }

            user.Ativo = novoStatus;
            user.DtAtualizacao = DateTime.UtcNow;
            
            var resultado = await _userManager.UpdateAsync(user);

            if (!resultado.Succeeded)
            {
                throw new InvalidOperationException(
                    string.Join("; ", resultado.Errors.Select(e => e.Description)));
            }

            _dbContext.Histories.Add(new History
            {
                ResponsavelId = adminId,
                Entidade = "Users",
                RegistroId = user.Id,
                Acao = novoStatus ? "REATIVADO" : "DESATIVADO",
                ValoresAnteriores = JsonSerializer.Serialize(new
                {
                    Ativo = ativoAnterior
                }),
                ValoresNovos = JsonSerializer.Serialize(new
                {
                    Ativo = novoStatus
                }),
                Motivo = motivo.Trim(),
                DataEvento = DateTime.UtcNow
            });

            await _dbContext.SaveChangesAsync();
            await transacao.CommitAsync();

            return true;
        }
    }
}