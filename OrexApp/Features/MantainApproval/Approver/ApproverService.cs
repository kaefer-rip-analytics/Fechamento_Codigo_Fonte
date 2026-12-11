using Microsoft.EntityFrameworkCore;
using OrexApp.Features.MantainApproval.Approver.DTOs;
using OrexApp.Infra.Banco;

namespace OrexApp.Features.MantainApproval.Approver;

public class ApproverService : IApproverService
{
    private readonly ApplicationDbContext _dbContext;

    public ApproverService(ApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<List<ApproverResponse>> SearchAsync(
        string? search,
        CancellationToken cancellationToken = default)
    {
        var query = _dbContext.Users
            .AsNoTracking()
            .Where(user =>
                user.Ativo &&
                user.Email != null && user.Email.Trim() != "" &&
                user.UserName != null && user.UserName.Trim() != "");

        var termo = search?.Trim().ToLowerInvariant();

        if (!string.IsNullOrWhiteSpace(termo))
        {
            query = query.Where(user =>
                user.Nome.ToLower().Contains(termo) ||
                user.Email!.ToLower().Contains(termo) ||
                user.Funcao.ToLower().Contains(termo));
        }

        return await query
            .OrderBy(user => user.Nome)
            .ThenBy(user => user.Id)
            .Take(100)
            .Select(user => new ApproverResponse(
                user.Id,
                user.Nome,
                user.Email!,
                user.Funcao))
            .ToListAsync(cancellationToken);
    }
}
