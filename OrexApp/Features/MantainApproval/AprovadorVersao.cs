using OrexApp.Features.MantainUser.User;

namespace OrexApp.Features.MantainApproval;

public class AprovadorVersao
{
    public long Id { get; set; }

    public long VersaoId { get; set; }
    public Versao Versao { get; set; } = null!;

    public string UsuarioId { get; set; } = string.Empty;
    public Users Usuario { get; set; } = null!;

    public string Nome { get; set; } = string.Empty;
    public string Login { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Funcao { get; set; } = string.Empty;
    public Decisao? Decisao { get; set; }

}
