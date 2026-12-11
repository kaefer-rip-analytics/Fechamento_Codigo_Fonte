using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using OrexApp.Features.MantainApproval.DTOs;
using OrexApp.Features.MantainApproval.Enums;
using OrexApp.Features.MantainUser.User;
using System.Text.Json;
using OrexApp.Features.MantainHistory;

using OrexApp.Infra.Banco;

namespace OrexApp.Features.MantainApproval;

public class ApprovalService : IApprovalService
{
    private readonly ApplicationDbContext _dbContext;
    private readonly UserManager<Users> _userManager;
    private readonly ILogger<ApprovalService> _logger;

    public ApprovalService(
        ApplicationDbContext dbContext,
        UserManager<Users> userManager,
        ILogger<ApprovalService> logger)
    {
        _dbContext = dbContext;
        _userManager = userManager;
        _logger = logger;
    }

    public async Task UpdateVersaoAsync(
        long versaoId,
        UpdateVersaoRequest request,
        string usuarioId,
        CancellationToken cancellationToken = default)
    {
        var usuario = await _userManager.FindByIdAsync(usuarioId);

        if (usuario is null || !usuario.Ativo ||
            !await _userManager.IsInRoleAsync(usuario, "ORCAMENTISTA"))
        {
            throw new UnauthorizedAccessException("Somente um Orçamentista ativo pode editar a preparação.");
        }

        var versao = await _dbContext.Versoes
            .FirstOrDefaultAsync(
                v => v.Id == versaoId &&
                     v.Aprovacao.OrcamentistaId == usuarioId,
                cancellationToken);

        if (versao is null)
            throw new KeyNotFoundException("Versão não encontrada.");

        if (versao.Status != StatusVersao.EM_PREPARACAO)
            throw new InvalidOperationException("Somente versões em preparação podem ser editadas.");

        if (request.AprovadoresIds is null)
        {
            throw new InvalidOperationException("Informe a lista de aprovadores.");
        }

        if (request.AprovadoresIds.Any(string.IsNullOrWhiteSpace))
        {
            throw new InvalidOperationException("A lista contém um identificador de aprovador inválido.");
        }

        if (request.AprovadoresIds.Distinct().Count() !=
            request.AprovadoresIds.Count)
        {
            throw new InvalidOperationException("Não é permitido selecionar aprovadores duplicados.");
        }

        if (request.AprovadoresIds.Contains(usuarioId))
        {
            throw new InvalidOperationException("O Orçamentista não pode aprovar o próprio orçamento.");
        }

        var aprovadores = await _dbContext.Users
            .AsNoTracking()
            .Where(u => request.AprovadoresIds.Contains(u.Id))
            .Select(u => new
            {
                u.Id,
                u.Nome,
                u.UserName,
                u.Email,
                u.Funcao,
                u.Ativo
            })
            .ToListAsync(cancellationToken);

        if (aprovadores.Count != request.AprovadoresIds.Count)
        {
            throw new InvalidOperationException("Um ou mais aprovadores não foram encontrados.");
        }

        if (aprovadores.Any(u =>
            !u.Ativo ||
            string.IsNullOrWhiteSpace(u.Email) ||
            string.IsNullOrWhiteSpace(u.UserName)))
        {
            throw new InvalidOperationException("Os aprovadores devem estar ativos e possuir e-mail e login.");
        }

        var idsComPerfilAprovador = (await _userManager.GetUsersInRoleAsync("APROVADOR"))
            .Select(u => u.Id)
            .ToHashSet();

        if (aprovadores.Any(u => !idsComPerfilAprovador.Contains(u.Id)))
        {
            throw new InvalidOperationException("Todos os aprovadores devem possuir o perfil Aprovador.");
        }

        await using var transacao = await _dbContext.Database.BeginTransactionAsync(cancellationToken);
        
        var selecionados = await _dbContext.AprovadoresVersao
            .Where(a => a.VersaoId == versaoId)
            .ToListAsync(cancellationToken);

        var valoresAnteriores = JsonSerializer.Serialize(new
        {
            AprovadoresIds = selecionados
                .Select(a => a.UsuarioId)
                .OrderBy(id => id)
                .ToArray(),
            versao.Comparativo,
            versao.Premissas,
            versao.Observacoes
        });

        var removidos = selecionados
            .Where(a => !request.AprovadoresIds.Contains(a.UsuarioId))
            .ToList();

        _dbContext.AprovadoresVersao.RemoveRange(removidos);

        var idsExistentes = selecionados
            .Select(a => a.UsuarioId)
            .ToHashSet();

        foreach (var aprovador in aprovadores)
        {
            if (idsExistentes.Contains(aprovador.Id))
                continue;

            _dbContext.AprovadoresVersao.Add(new AprovadorVersao
            {
                VersaoId = versaoId,
                UsuarioId = aprovador.Id,
                Nome = aprovador.Nome,
                Login = aprovador.UserName!,
                Email = aprovador.Email!,
                Funcao = aprovador.Funcao
            });
        }

        versao.Comparativo = request.Comparativo;
        versao.Premissas = request.Premissas;
        versao.Observacoes = request.Observacoes;

        var valoresNovos = JsonSerializer.Serialize(new
        {
            AprovadoresIds = request.AprovadoresIds
                .OrderBy(id => id)
                .ToArray(),
            versao.Comparativo,
            versao.Premissas,
            versao.Observacoes
        });

        if (valoresAnteriores != valoresNovos)
        {
            _dbContext.Histories.Add(new History
            {
                ResponsavelId = usuarioId,
                Entidade = "Versoes",
                RegistroId = versao.Id.ToString(),
                Acao = "PREPARACAO_ALTERADA",
                ValoresAnteriores = valoresAnteriores,
                ValoresNovos = valoresNovos,
                DataEvento = DateTime.UtcNow
            });
        }

        await _dbContext.SaveChangesAsync(cancellationToken);
        await transacao.CommitAsync(cancellationToken);
    }
    public async Task<long> ReceberOrcamentoAsync(
    ReceberOrcamentoRequest request,
    CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();

        if (request.OportunidadeCrmId == Guid.Empty ||
            request.RevisaoCrmId == Guid.Empty)
        {
            throw new InvalidOperationException("Informe os identificadores da oportunidade e da revisão.");
        }

        if (string.IsNullOrWhiteSpace(request.CodigoProposta) ||
            request.CodigoProposta.Trim().Length > 100 ||
            request.Revisao < 0)
        {
            throw new InvalidOperationException("Código da proposta ou número da revisão inválido.");
        }

        if (string.IsNullOrWhiteSpace(request.TrabalhadoPorLogin) ||
            string.IsNullOrWhiteSpace(request.TipoValor))
        {
            throw new InvalidOperationException("Informe Trabalhado Por e Tipo de Valor.");
        }

        if (request.ValorTotal < 0 ||
            request.Orcamento.ValueKind != JsonValueKind.Object)
        {
            throw new InvalidOperationException("Valor total inválido ou orçamento fora do formato esperado.");
        }

        var login = request.TrabalhadoPorLogin.Trim();

        var orcamentista = await _userManager.FindByNameAsync(login);

        if (orcamentista is null)
        {
            throw new InvalidOperationException("O usuário informado em Trabalhado Por não está cadastrado.");
        }

        if (!orcamentista.Ativo)
        {
            throw new InvalidOperationException("O usuário informado em Trabalhado Por está desativado.");
        }

        var possuiPerfilOrcamentista = await _userManager.IsInRoleAsync(orcamentista, "ORCAMENTISTA");

        await using var transacao = await _dbContext.Database.BeginTransactionAsync(
            System.Data.IsolationLevel.Serializable,
            cancellationToken);

        var aprovacao = await _dbContext.Aprovacoes
            .FirstOrDefaultAsync(
                a => a.RevisaoCrmId == request.RevisaoCrmId,
                cancellationToken);

        if (aprovacao is not null)
        {
            if (aprovacao.OportunidadeCrmId != request.OportunidadeCrmId ||
                aprovacao.CodigoProposta != request.CodigoProposta.Trim() ||
                aprovacao.Revisao != request.Revisao)
            {
                throw new InvalidOperationException("Os dados de identificação não correspondem à aprovação existente.");
            }

            if (aprovacao.Encerrada)
            {
                throw new InvalidOperationException("Uma revisão aprovada não pode ser reenviada. Crie uma nova revisão no CRM.");
            }
        }

        Versao? ultimaVersao = null;

        if (aprovacao is not null)
        {
            ultimaVersao = await _dbContext.Versoes
                .Include(v => v.Aprovadores)
                .Include(v => v.Anexos)
                .AsSplitQuery()
                .Where(v => v.AprovacaoId == aprovacao.Id)
                .OrderByDescending(v => v.Numero)
                .FirstOrDefaultAsync(cancellationToken);

            if (ultimaVersao?.Status == StatusVersao.APROVADA)
            {
                throw new InvalidOperationException("Uma revisão aprovada exige uma nova revisão no CRM.");
            }

            if (ultimaVersao?.Status == StatusVersao.ENVIADA)
            {
                throw new InvalidOperationException("A versão está aguardando aprovação. Cancele o envio antes de reenviar.");
            }

            if (ultimaVersao?.Status == StatusVersao.EM_PREPARACAO)
            {
                await transacao.CommitAsync(cancellationToken);
                return ultimaVersao.Id;
            }
        }

        var ehBudget = string.Equals(
            request.TipoValor.Trim(),
            "Budget",
            StringComparison.OrdinalIgnoreCase);

        var quantidadeMinima = ehBudget
            ? request.ValorTotal switch
            {
                < 10_000_000m => 1,
                < 80_000_000m => 2,
                _ => 3
            }
            : request.ValorTotal switch
            {
                < 40_000_000m => 3,
                < 80_000_000m => 4,
                _ => 5
            };

        if (aprovacao is null)
        {
            aprovacao = new Approval
            {
                OportunidadeCrmId = request.OportunidadeCrmId,
                RevisaoCrmId = request.RevisaoCrmId,
                CodigoProposta = request.CodigoProposta.Trim(),
                Revisao = request.Revisao,
                OrcamentistaId = orcamentista.Id,
                Encerrada = false,
                DataCriacao = DateTime.UtcNow
            };

            _dbContext.Aprovacoes.Add(aprovacao);
        }

        aprovacao.OrcamentistaId = orcamentista.Id;

        var novaVersao = new Versao
        {
            Aprovacao = aprovacao,
            Numero = (ultimaVersao?.Numero ?? 0) + 1,
            Status = StatusVersao.EM_PREPARACAO,
            OrcamentoJson = request.Orcamento.GetRawText(),
            QuantidadeMinimaAprovadores = quantidadeMinima,
            Comparativo = ultimaVersao?.Comparativo,
            Premissas = ultimaVersao?.Premissas,
            Observacoes = ultimaVersao?.Observacoes,
            DataCriacao = DateTime.UtcNow
        };

        if (ultimaVersao is not null)
        {
            foreach (var anterior in ultimaVersao.Aprovadores)
            {
                novaVersao.Aprovadores.Add(new AprovadorVersao
                {
                    UsuarioId = anterior.UsuarioId,
                    Nome = anterior.Nome,
                    Login = anterior.Login,
                    Email = anterior.Email,
                    Funcao = anterior.Funcao
                });
            }

            foreach (var anterior in ultimaVersao.Anexos)
            {
                novaVersao.Anexos.Add(new Anexo
                {
                    NomeArquivo = anterior.NomeArquivo,
                    Caminho = anterior.Caminho,
                    ContentType = anterior.ContentType,
                    TamanhoBytes = anterior.TamanhoBytes,
                    DataCriacao = DateTime.UtcNow
                });
            }
        }

        _dbContext.Versoes.Add(novaVersao);

        await _dbContext.SaveChangesAsync(cancellationToken);

        _dbContext.Histories.Add(new History
        {
            ResponsavelId = orcamentista.Id,
            Entidade = "Versoes",
            RegistroId = novaVersao.Id.ToString(),
            Acao = "ORCAMENTO_RECEBIDO",
            ValoresNovos = JsonSerializer.Serialize(new
            {
                AprovacaoId = aprovacao.Id,
                NumeroAprovacao = aprovacao.Numero,
                VersaoId = novaVersao.Id,
                NumeroVersao = novaVersao.Numero,
                TrabalhadoPorId = orcamentista.Id,
                Status = novaVersao.Status.ToString(),
                novaVersao.QuantidadeMinimaAprovadores
            }),
            DataEvento = DateTime.UtcNow
        });

        await _dbContext.SaveChangesAsync(cancellationToken);
        await transacao.CommitAsync(cancellationToken);

        if (!possuiPerfilOrcamentista)
        {
            _logger.LogWarning(
                "Aprovação {AprovacaoId}, versão {VersaoId}, recebida com " +
                "responsável {ResponsavelId} sem perfil ORCAMENTISTA. " +
                "É necessária a atuação de um Administrador.",
                aprovacao.Id,
                novaVersao.Id,
                orcamentista.Id);

            // INTEGRAÇÃO REAL:
            // Notificar administradores por um adaptador de notificações.
            // Registrar a entrega pendente para reprocessamento.
            // Falha na notificação não deve desfazer o recebimento.
        }

        return novaVersao.Id;
    }
}
