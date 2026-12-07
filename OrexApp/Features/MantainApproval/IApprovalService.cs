using OrexApp.Features.MantainApproval.DTOs;

namespace OrexApp.Features.MantainApproval;

public interface IApprovalService
{
    Task UpdateVersaoAsync(long versaoId, UpdateVersaoRequest request, string usuarioId, CancellationToken cancellationToken = default);
    Task<long> ReceberOrcamentoAsync(ReceberOrcamentoRequest request, CancellationToken cancellationToken = default);
}
