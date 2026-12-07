using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using OrexApp.Features.MantainApproval.DTOs;

namespace OrexApp.Features.MantainApproval;

[ApiController]
[Authorize(Roles = "ORCAMENTISTA")]
[Route("api/approval")]
public class ApprovalController : ControllerBase
{
    private readonly IApprovalService _approvalService;

    public ApprovalController(IApprovalService approvalService)
    {
        _approvalService = approvalService;
    }

    [HttpPut("versoes/{versaoId:long}/preparacao")]
    public async Task<IActionResult> UpdatePreparacao(
        long versaoId,
        [FromBody] UpdateVersaoRequest request,
        CancellationToken cancellationToken)
    {
        var usuarioId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrWhiteSpace(usuarioId))
            return Unauthorized();

        try
        {
            await _approvalService.UpdateVersaoAsync(
                versaoId, request, usuarioId, cancellationToken);

            return NoContent();
        }
        catch (KeyNotFoundException e)
        {
            return NotFound(new { mensagem = e.Message });
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
        catch (InvalidOperationException e)
        {
            return BadRequest(new { mensagem = e.Message });
        }
    }
}
