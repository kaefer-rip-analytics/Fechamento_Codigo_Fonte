import type { StatusDecisao } from '../enums/statusDecisao'

export interface Decisao {
  id: number
  versaoId: number
  usuarioId: string
  status: StatusDecisao
  comentario: string | null
  dataDecisao: string | null
}
