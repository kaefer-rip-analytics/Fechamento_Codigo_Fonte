using System.ComponentModel.DataAnnotations;

namespace OrexApp.Features.MantainApproval.DTOs;

public record UpdateVersaoRequest(
    [Required]
    List<string> AprovadoresIds,

    string? Comparativo,
    string? Premissas,
    string? Observacoes
);