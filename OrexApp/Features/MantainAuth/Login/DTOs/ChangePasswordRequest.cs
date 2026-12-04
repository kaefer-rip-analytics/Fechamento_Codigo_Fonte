using System.ComponentModel.DataAnnotations;

namespace OrexApp.Features.MantainAuth.Login.DTOs;

public record ChangePasswordRequest(
    [Required]
    string SenhaAtual,

    [Required]
    [MinLength(6)]
    string NovaSenha);
