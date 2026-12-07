namespace OrexApp.Features.MantainApproval;

public class Anexo
{
    public long Id { get; set; }
    public long VersaoId { get; set; }
    public Versao Versao { get; set; } = null!;
    public string NomeArquivo { get; set; } = string.Empty;
    public string Caminho { get; set; } = string.Empty;
    public string ContentType { get; set; } = string.Empty;
    public long TamanhoBytes { get; set; }
    public DateTime DataCriacao { get; set; } = DateTime.UtcNow;
}
