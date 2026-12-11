import { approvalsMock } from './approvals.mock'
import { approvalHistoryMock } from './approvalHistory.mock'
import { approvalVersionsMock } from './approvalVersions.mock'
import { attachmentsMock } from './attachments.mock'
import { approversMock, orcamentistasMock } from './approvers.mock'
import { getAuthenticatedUser } from '../../MantainAuth/services/AuthService'
import type { UpdatePreparationRequest } from '../services/ApprovalService'
import type { Approval, ApprovalHistory, ApprovalStatus } from '../types/approval'

// MOCK DE APRESENTAÇÃO.
// Estado só em memória (some ao recarregar a página). A identidade é o usuário
// logado, comparado por e-mail com as pessoas dos mocks (os mesmos e-mails do
// DemoUserSeed), porque os IDs dos mocks não são os IDs do banco.
// Este arquivo pode ser removido junto com o modo mock.

const approvals: Approval[] = structuredClone(approvalsMock)
const history: ApprovalHistory[] = structuredClone(approvalHistoryMock)

function emailDoMock(id: string): string | undefined {
  return [...approversMock, ...orcamentistasMock]
    .find(pessoa => pessoa.id === id)
    ?.email.toLowerCase()
}

function usuarioAtual() {
  const usuario = getAuthenticatedUser()
  if (!usuario) throw new Error('Sessão expirada. Entre novamente.')
  return usuario
}

const versoesEnviadas: Approval['versaoStatus'][] = ['ENVIADA', 'APROVADA', 'REJEITADA']

// ADMIN vê todos; ORCAMENTISTA só os dele; APROVADOR só o que foi enviado para ele.
// Com mais de um perfil, vale a soma do que cada perfil permite.
function podeVer(approval: Approval): boolean {
  const usuario = getAuthenticatedUser()
  if (!usuario) return false
  if (usuario.roles.includes('ADMIN')) return true
  if (ehOrcamentistaDe(approval)) return true

  return (
    usuario.roles.includes('APROVADOR') &&
    versoesEnviadas.includes(approval.versaoStatus) &&
    approval.aprovadores.some(
      item => item.email.toLowerCase() === usuario.email.toLowerCase(),
    )
  )
}

function buscar(id: number): Approval {
  const approval = approvals.find(item => item.id === id)
  if (!approval || !podeVer(approval)) {
    throw new Error('Aprovação demonstrativa não encontrada.')
  }
  return approval
}

function ehOrcamentistaDe(approval: Approval): boolean {
  const usuario = getAuthenticatedUser()

  return (
    usuario !== null &&
    usuario.roles.includes('ORCAMENTISTA') &&
    emailDoMock(approval.orcamentistaId) === usuario.email.toLowerCase()
  )
}

function decisaoPendente(approval: Approval, versaoId: number) {
  const usuario = getAuthenticatedUser()

  if (
    !usuario ||
    !usuario.roles.includes('APROVADOR') ||
    approval.versaoId !== versaoId ||
    approval.status !== 'AGUARDANDO_APROVACAO' ||
    approval.versaoStatus !== 'ENVIADA'
  ) {
    return undefined
  }

  return approval.aprovadores.find(
    item =>
      item.email.toLowerCase() === usuario.email.toLowerCase() &&
      item.decisao === 'PENDENTE',
  )
}

function registrar(
  approval: Approval,
  acao: ApprovalHistory['acao'],
  descricao: string,
) {
  history.push({
    id: crypto.randomUUID(),
    approvalId: approval.id,
    versaoId: approval.versaoId,
    acao,
    descricao,
    responsavel: usuarioAtual().nome,
    dataEvento: new Date().toISOString(),
  })
}

export const ApprovalPresentationMock = {
  canManage(approval: Approval): boolean {
    return ehOrcamentistaDe(approval)
  },

  async canDecide(id: number, versaoId: number): Promise<boolean> {
    return decisaoPendente(buscar(id), versaoId) !== undefined
  },

  async getAll(status?: ApprovalStatus) {
    return structuredClone(
      approvals.filter(
        item => podeVer(item) && (!status || item.status === status),
      ),
    )
  },

  async getById(id: number) {
    return structuredClone(buscar(id))
  },

  async getApprovers(search = '') {
    const termo = search.trim().toLocaleLowerCase('pt-BR')

    return structuredClone(
      approversMock.filter(user =>
        `${user.nome} ${user.email} ${user.funcao}`
          .toLocaleLowerCase('pt-BR')
          .includes(termo),
      ),
    )
  },

  async getHistory(approvalId: number) {
    buscar(approvalId)
    return structuredClone(
      history.filter(item => item.approvalId === approvalId),
    )
  },

  async getVersions(approvalId: number) {
    buscar(approvalId)
    return structuredClone(
      approvalVersionsMock
        .filter(item => item.approvalId === approvalId)
        .sort((a, b) => b.numero - a.numero),
    )
  },

  async getAttachments(approvalId: number, versaoId: number) {
    buscar(approvalId)
    return structuredClone(
      attachmentsMock.filter(item =>
        item.approvalId === approvalId &&
        item.versaoId === versaoId,
      ),
    )
  },

  async updatePreparation(
    versaoId: number,
    data: UpdatePreparationRequest,
  ): Promise<void> {
    const approval = approvals.find(item => item.versaoId === versaoId)
    if (!approval) throw new Error('Versão demonstrativa não encontrada.')
    if (!ehOrcamentistaDe(approval) || approval.versaoStatus !== 'EM_PREPARACAO') {
      throw new Error('Somente o orçamentista responsável edita a preparação.')
    }

    approval.aprovadores = data.aprovadoresIds.map(id => {
      const pessoa = approversMock.find(item => item.id === id)
      if (!pessoa) throw new Error('Aprovador demonstrativo não encontrado.')
      if (pessoa.id === approval.orcamentistaId) {
        throw new Error('O orçamentista não pode aprovar o próprio orçamento.')
      }
      return { ...pessoa, decisao: 'PENDENTE' as const }
    })
    approval.comparativo = data.comparativo ?? ''
    approval.premissas = data.premissas ?? ''
    approval.observacoes = data.observacoes ?? ''
    registrar(approval, 'PREPARACAO_ALTERADA', 'Preparação alterada.')
  },

  async addAttachment(): Promise<void> {
    throw new Error('Apresentação MOCK: upload indisponível.')
  },

  async removeAttachment(): Promise<void> {
    throw new Error('Apresentação MOCK: remoção indisponível.')
  },

  async send(id: number, approverIds: string[]): Promise<void> {
    const approval = buscar(id)
    if (!ehOrcamentistaDe(approval) || approval.versaoStatus !== 'EM_PREPARACAO') {
      throw new Error('Somente o orçamentista responsável envia o orçamento.')
    }
    if (approverIds.length < approval.quantidadeMinimaAprovadores) {
      throw new Error(
        `Selecione ao menos ${approval.quantidadeMinimaAprovadores} aprovador(es).`,
      )
    }

    approval.aprovadores = approverIds.map(approverId => {
      const pessoa = approversMock.find(item => item.id === approverId)
      if (!pessoa) throw new Error('Aprovador demonstrativo não encontrado.')
      return { ...pessoa, decisao: 'PENDENTE' as const }
    })
    approval.status = 'AGUARDANDO_APROVACAO'
    approval.versaoStatus = 'ENVIADA'
    approval.dataEnvio = new Date().toISOString()
    registrar(approval, 'ENVIADA', 'Enviado para aprovação.')
  },

  async decide(
    id: number,
    versaoId: number,
    decisao: 'APROVADO' | 'REJEITADO',
    comentario = '',
  ): Promise<void> {
    const approval = buscar(id)
    const minhaDecisao = decisaoPendente(approval, versaoId)

    if (!minhaDecisao) {
      throw new Error('Esta conta não possui decisão pendente nesta versão.')
    }
    if (decisao === 'REJEITADO' && !comentario.trim()) {
      throw new Error('Informe o motivo da rejeição.')
    }

    const agora = new Date().toISOString()
    minhaDecisao.decisao = decisao
    minhaDecisao.comentario = comentario.trim() || undefined
    minhaDecisao.dataDecisao = agora

    if (decisao === 'REJEITADO') {
      approval.status = 'REJEITADO'
      approval.versaoStatus = 'REJEITADA'
      approval.dataEncerramento = agora
    } else if (approval.aprovadores.every(item => item.decisao === 'APROVADO')) {
      approval.status = 'APROVADO'
      approval.versaoStatus = 'APROVADA'
      approval.dataEncerramento = agora
    }

    registrar(
      approval,
      'DECISAO_REGISTRADA',
      decisao === 'APROVADO' ? 'Aprovou.' : `Rejeitou: ${comentario.trim()}`,
    )
  },

  async cancel(id: number, motivo: string): Promise<void> {
    const approval = buscar(id)
    if (!ehOrcamentistaDe(approval) || approval.versaoStatus !== 'ENVIADA') {
      throw new Error('Somente o orçamentista responsável cancela o envio.')
    }
    if (!motivo.trim()) throw new Error('Informe o motivo do cancelamento.')

    approval.status = 'NAO_ENVIADO'
    approval.versaoStatus = 'CANCELADA'
    approval.motivoCancelamento = motivo.trim()
    approval.aprovadores = approval.aprovadores.map(item => ({
      ...item,
      decisao: 'PENDENTE' as const,
      comentario: undefined,
      dataDecisao: undefined,
    }))
    registrar(approval, 'CANCELADA', `Envio cancelado: ${motivo.trim()}`)
  },

  async prepareNewVersion(): Promise<void> {
    throw new Error('Apresentação MOCK: nova versão vem do CRM.')
  },
}
