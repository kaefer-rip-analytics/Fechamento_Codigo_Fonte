using OrexApp.Features.MantainUser.User;

namespace OrexApp.Features.MantainApproval;

public class Approval
{
    public long Id { get; set; }
    public string Numero { get; set; } = string.Empty;
    public Guid OportunidadeCrmId { get; set; }
    public Guid RevisaoCrmId { get; set; }
    public string CodigoProposta { get; set; } = string.Empty;
    public int Revisao { get; set; }
    public string OrcamentistaId { get; set; } = string.Empty;
    public Users Orcamentista { get; set; } = null!;
    public bool Encerrada { get; set; }
    public DateTime DataCriacao { get; set; } = DateTime.UtcNow;
    public DateTime? DataEncerramento { get; set; }
    public ICollection<Versao> Versoes { get; set; } = new List<Versao>();
}
