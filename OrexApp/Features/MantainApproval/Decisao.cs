using OrexApp.Features.MantainApproval.Enums;

namespace OrexApp.Features.MantainApproval;

public class Decisao
{
    public long Id { get; set; }
    public long AprovadorVersaoId { get; set; }
    public AprovadorVersao AprovadorVersao { get; set; } = null!;
    public StatusDecisao Status { get; set; } = StatusDecisao.PENDENTE;
    public string? Comentario { get; set; }
    public DateTime? DataDecisao { get; set; }
}
