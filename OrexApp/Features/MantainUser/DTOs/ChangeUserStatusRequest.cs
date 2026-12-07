using System.ComponentModel.DataAnnotations;

namespace OrexApp.Features.MantainUser.DTOs;

public record ChangeUserStatusRequest(
    [Required]
    bool? NovoStatus,

    [Required]
    [StringLength(500)]
    string Motivo);
