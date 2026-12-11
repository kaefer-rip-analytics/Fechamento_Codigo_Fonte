using OrexApp.Features.MantainApproval.Approver.DTOs;

namespace OrexApp.Features.MantainApproval.Approver;

public interface IApproverService
{
    Task<List<ApproverResponse>> SearchAsync(
        string? search,
        CancellationToken cancellationToken = default);
}
