using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using OrexApp.Features.MantainApproval.Approver.DTOs;

namespace OrexApp.Features.MantainApproval.Approver;

[ApiController]
[Authorize(Roles = "ADMIN,ORCAMENTISTA")]
[Route("api/approvers")]
public class ApproverController : ControllerBase
{
    private readonly IApproverService _service;

    public ApproverController(IApproverService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<ActionResult<List<ApproverResponse>>> Get(
        [FromQuery] string? search,
        CancellationToken cancellationToken)
    {
        return Ok(await _service.SearchAsync(
            search, cancellationToken));
    }
}
