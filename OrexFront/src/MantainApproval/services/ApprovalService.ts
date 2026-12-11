import type { Approval, ApprovalStatus, Approver, ApprovalHistory, ApprovalAttachment, ApprovalVersionSnapshot } from '../types/approval'
import { api } from '../../services/api'
import { getAuthenticatedUser } from '../../MantainAuth/services/AuthService'

export interface UpdatePreparationRequest {
  aprovadoresIds: string[]
  comparativo: string | null
  premissas: string | null
  observacoes: string | null
}

function pendente(operacao: string): never {
  throw new Error(`${operacao}: endpoint do backend ainda não implementado.`)
}

export const ApprovalService = {
  canManage(approval: Approval): boolean {
    const usuario = getAuthenticatedUser()

    return (
      usuario !== null &&
      usuario.roles.includes('ORCAMENTISTA') &&
      usuario.userId === approval.orcamentistaId
    )
  },

  async getApprovers(search = ''): Promise<Approver[]> {
    const response = await api.get<Approver[]>('/approvers', {
      params: { search },
    })

    return response.data
  },

  async updatePreparation(
    versaoId: number,
    data: UpdatePreparationRequest,
  ): Promise<void> {
    await api.put(
      `/approval/versoes/${versaoId}/preparacao`,
      data,
    )
  },

  async getAll(_status?: ApprovalStatus): Promise<Approval[]> {
    return pendente('Consulta de aprovações')
  },

  async getById(_id: number): Promise<Approval> {
    return pendente('Detalhes da aprovação')
  },

  async getHistory(_approvalId: number): Promise<ApprovalHistory[]> {
    return pendente('Histórico da aprovação')
  },

  async getVersions(
    _approvalId: number,
  ): Promise<ApprovalVersionSnapshot[]> {
    return pendente('Consulta de versões')
  },

  async getAttachments(
    _approvalId: number,
    _versaoId: number,
  ): Promise<ApprovalAttachment[]> {
    return pendente('Consulta de anexos')
  },

  async addAttachment(
    _approvalId: number,
    _versaoId: number,
    _file: File,
  ): Promise<void> {
    return pendente('Upload de anexo')
  },

  async removeAttachment(
    _approvalId: number,
    _versaoId: number,
    _attachmentId: string,
  ): Promise<void> {
    return pendente('Remoção de anexo')
  },

  async send(
    _id: number,
    _approverIds: string[],
  ): Promise<void> {
    return pendente('Envio da aprovação')
  },

  async decide(
    _id: number,
    _versaoId: number,
    _decisao: 'APROVADO' | 'REJEITADO',
    _comentario = '',
  ): Promise<void> {
    return pendente('Registro de decisão')
  },

  async canDecide(
    _id: number,
    _versaoId: number,
  ): Promise<boolean> {
    return pendente('Consulta de permissão de decisão')
  },

  async cancel(
    _id: number,
    _motivo: string,
  ): Promise<void> {
    return pendente('Cancelamento da aprovação')
  },

  async prepareNewVersion(_id: number): Promise<void> {
    throw new Error(
      'A nova versão deve ser criada pelo recebimento do orçamento do CRM.',
    )
  },
}