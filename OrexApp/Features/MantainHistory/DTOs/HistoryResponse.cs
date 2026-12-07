namespace OrexApp.Features.MantainHistory.DTOs;

public record HistoryResponse(
    long Id,
    string ResponsavelId,
    string NomeResponsavel,
    string Entidade,
    string RegistroId,
    string Acao,
    string? ValoresAnteriores,
    string? ValoresNovos,
    string? Motivo,
    DateTime DataEvento);
