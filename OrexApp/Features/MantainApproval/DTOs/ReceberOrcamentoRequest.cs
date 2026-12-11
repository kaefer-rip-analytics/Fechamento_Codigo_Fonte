using System.ComponentModel.DataAnnotations;
using System.Text.Json;

namespace OrexApp.Features.MantainApproval.DTOs;

public record ReceberOrcamentoRequest(
    Guid OportunidadeCrmId,
    Guid RevisaoCrmId,

    [Required]
    [StringLength(100)]
    string CodigoProposta,

    [Range(0, int.MaxValue)]
    int Revisao,

    [Required]
    string TrabalhadoPorLogin,

    [Required]
    string TipoValor,

    decimal ValorTotal,

    JsonElement Orcamento,
    
    [StringLength(100)]
    string? TrabalhadoPorNome = null,

    [EmailAddress]
    string? TrabalhadoPorEmail = null);
