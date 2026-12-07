namespace OrexApp.Features.MantainUser;

public class UserStatusHistory
{
    public long Id { get; set; }

    public string UsuarioId { get; set; } = string.Empty;

    public string AdministradorId { get; set; } = string.Empty;

    public bool AtivoAnterior { get; set; }

    public bool AtivoNovo { get; set; }

    public string Motivo { get; set; } = string.Empty;

    public DateTime DataAlteracao { get; set; } = DateTime.UtcNow;
}
