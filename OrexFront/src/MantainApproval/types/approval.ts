export type ApprovalStatus =
  | 'NAO_ENVIADO'
  | 'AGUARDANDO_APROVACAO'
  | 'APROVADO'
  | 'REJEITADO'

export type DecisionStatus = 'PENDENTE' | 'APROVADO' | 'REJEITADO'

export interface Approver {
  id: string
  nome: string
  email: string
  funcao: string
}

export interface ApprovalApprover extends Approver {
  decisao: DecisionStatus
  comentario?: string
  dataDecisao?: string
}

export interface Approval {
  id: number
  numero: string
  codigoProposta: string
  revisao: number
  versaoId: number
  versaoNumero: number
  status: ApprovalStatus
  titulo: string
  cliente: string
  filial: string
  orcamentistaId: string
  dataCriacao: string
  dataEntrega: string
  dataEnvio?: string
  dataEncerramento?: string
  valorTotal: number
  receitaLiquida: number
  prazo: number
  tipoDuracao: 'DIAS' | 'MESES'
  tipoValor: string
  modalidade: string
  mod: number
  moi: number
  escopo: string
  comparativo: string
  premissas: string
  observacoes: string
  quantidadeMinimaAprovadores: number
  aprovadores: ApprovalApprover[],
  versaoStatus: VersionStatus
  motivoCancelamento?: string
}

export interface ApprovalHistory {
  id: string
  approvalId: number
  versaoId: number
  acao: 'PREPARACAO_ALTERADA' | 'ENVIADA' | 'CANCELADA' | 'DECISAO_REGISTRADA'
  descricao: string
  responsavel: string
  dataEvento: string
}

export type VersionStatus =
  | 'EM_PREPARACAO'
  | 'ENVIADA'
  | 'APROVADA'
  | 'REJEITADA'
  | 'CANCELADA'

export interface ApprovalVersionSnapshot {
  approvalId: number
  versaoId: number
  numero: number
  dados: Approval
}

export interface ApprovalAttachment {
  id: string
  approvalId: number
  versaoId: number
  nomeArquivo: string
  tamanhoBytes: number
  dataCriacao: string
}