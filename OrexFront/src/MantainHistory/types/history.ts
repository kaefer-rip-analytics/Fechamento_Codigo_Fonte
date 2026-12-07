export interface History {
  id: number
  responsavelId: string
  nomeResponsavel: string
  entidade: string
  registroId: string
  acao: string
  valoresAnteriores: string | null
  valoresNovos: string | null
  motivo: string | null
  dataEvento: string
}
