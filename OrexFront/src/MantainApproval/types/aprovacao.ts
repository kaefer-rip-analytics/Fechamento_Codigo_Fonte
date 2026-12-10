import type { StatusAprovacao } from '../enums/statusAprovacao'

export interface Aprovacao {
  id: number
  numero: string
  oportunidadeCrmId: string
  revisaoCrmId: string
  codigoProposta: string
  revisao: number
  orcamentistaId: string
  status: StatusAprovacao
  encerrada: boolean
  dataCriacao: string
  dataEncerramento: string | null
}
