using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OrexApp.Features.MantainHistory.DTOs;
using OrexApp.Infra.Banco;

namespace OrexApp.Features.MantainHistory;

[ApiController]
[Authorize(Roles = "ADMIN")]
[Route("api/history")]
public class HistoryController : ControllerBase
{
    private readonly ApplicationDbContext _dbContext;

    public HistoryController(ApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    [HttpGet]
    public async Task<ActionResult<List<HistoryResponse>>> Get(
        [FromQuery] string entidade,
        [FromQuery] string registroId,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(entidade) ||
            string.IsNullOrWhiteSpace(registroId))
        {
            return BadRequest("Informe a entidade e o registro.");
        }

        var historicos = await _dbContext.Histories
            .AsNoTracking()
            .Where(h =>
                h.Entidade == entidade &&
                h.RegistroId == registroId)
            .OrderByDescending(h => h.DataEvento)
            .ThenByDescending(h => h.Id)
            .Take(100)
            .Select(h => new HistoryResponse(
                h.Id,
                h.ResponsavelId,
                h.Responsavel.Nome,
                h.Entidade,
                h.RegistroId,
                h.Acao,
                h.ValoresAnteriores,
                h.ValoresNovos,
                h.Motivo,
                h.DataEvento))
            .ToListAsync(cancellationToken);

        return Ok(historicos);
    }
}
