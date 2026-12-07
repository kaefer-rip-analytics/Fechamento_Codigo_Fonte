using OrexApp.Features.MantainApproval.Enums;

namespace OrexApp.Features.MantainApproval;

public class Versao
{
    public long Id { get; set; }
    public long AprovacaoId { get; set; }
    public Approval Aprovacao { get; set; } = null!;
    public int Numero { get; set; }
    public StatusVersao Status { get; set; } = StatusVersao.EM_PREPARACAO;
    public string OrcamentoJson { get; set; } = "{}";
    public string? ParametrosJson { get; set; }
    public int QuantidadeMinimaAprovadores { get; set; }
    public string? Comparativo { get; set; }
    public string? Premissas { get; set; }
    public string? Observacoes { get; set; }
    public string? MotivoCancelamento { get; set; }
    public DateTime DataCriacao { get; set; } = DateTime.UtcNow;
    public DateTime? DataEnvio { get; set; }
    public DateTime? DataEncerramento { get; set; }
    public ICollection<AprovadorVersao> Aprovadores { get; set; } = new List<AprovadorVersao>();
    public ICollection<Anexo> Anexos { get; set; } = new List<Anexo>();

}
