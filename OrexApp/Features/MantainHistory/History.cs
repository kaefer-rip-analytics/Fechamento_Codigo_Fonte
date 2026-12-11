using OrexApp.Features.MantainUser.User;

namespace OrexApp.Features.MantainHistory;

public class History
{
    public long Id { get; set; }
    public string? ResponsavelId { get; set; } = string.Empty;
    public Users? Responsavel { get; set; } = null!;
    public string Entidade { get; set; } = string.Empty;
    public string RegistroId { get; set; } = string.Empty;
    public string Acao { get; set; } = string.Empty;
    public string? MetodoHttp { get; set; }
    public string? Rota { get; set; }
    public string? CorrelationId { get; set; }
    public string? ValoresAnteriores { get; set; }
    public string? ValoresNovos { get; set; }
    public string? Motivo { get; set; }
    public DateTime DataEvento { get; set; } = DateTime.UtcNow;
}
