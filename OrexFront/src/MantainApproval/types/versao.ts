import type { StatusVersao } from '../enums/statusVersao'

export interface Versao {
  id: number
  aprovacaoId: number
  numero: number
  status: StatusVersao
  orcamentoJson: string
  parametrosJson: string | null
  quantidadeMinimaAprovadores: number
  comparativo: string | null
  premissas: string | null
  observacoes: string | null
  motivoCancelamento: string | null
  dataCriacao: string
  dataEnvio: string | null
  dataEncerramento: string | null
}
