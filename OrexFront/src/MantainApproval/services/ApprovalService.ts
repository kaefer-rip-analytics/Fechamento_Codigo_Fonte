import type { Approval, ApprovalStatus, Approver, ApprovalHistory, ApprovalAttachment} from '../types/approval'
import { approvalsMock, minimoAprovadores } from '../mocks/approvals.mock'
import { approversMock} from '../mocks/approvers.mock'
import { getMockUser } from '../../MantainUser/mocks/users.mock'
import { approvalHistoryMock } from '../mocks/approvalHistory.mock'
import { approvalVersionsMock } from '../mocks/approvalVersions.mock'
import { mockApproverId, setMockApproverId, mockOperator } from '../mocks/session.mock'
import { attachmentsMock } from '../mocks/attachments.mock'
// Ativar junto com a implementação real:
// import { api } from '../../services/api'

export interface UpdatePreparationRequest {
  aprovadoresIds: string[]
  comparativo: string | null
  premissas: string | null
  observacoes: string | null
}

const useMocks = import.meta.env.VITE_USE_APPROVAL_MOCKS === 'true'

// MOCK: estado em memória. Recarregar a página restaura os dados.
const approvals: Approval[] = structuredClone(approvalsMock)

// MOCK: histórico em memória, restaurado ao recarregar.
const history: ApprovalHistory[] = structuredClone(approvalHistoryMock)

// MOCK: versões preservadas até recarregar a página.
const versions = structuredClone(approvalVersionsMock)

// MOCK: substituir pela persistência de anexos na API.
const attachments: ApprovalAttachment[] = structuredClone(attachmentsMock)

function isMockUserActive(id: string): boolean {
  return getMockUser(id)?.ativo === true
}

function getMockOperatorRole(): string | undefined {
  return getMockUser(mockOperator.userId)?.roles[0]
}

function getCurrentMockApprovers(): Approver[] {
  return approversMock.flatMap(item => {
    const user = getMockUser(item.id)

    return user
      ? [{
          id: user.id,
          nome: user.nome,
          email: user.email,
          funcao: user.funcao,
        }]
      : []
  })
}

function isMockOwner(approval: Approval): boolean {
  return (
    useMocks &&
    isMockUserActive(mockOperator.userId) &&
    getMockOperatorRole() === 'ORCAMENTISTA' &&
    mockOperator.userId === approval.orcamentistaId
  )
}

function validateMockOwner(approval: Approval): void {
  if (!isMockOwner(approval)) {
    throw new Error(
      'Somente o Orçamentista responsável pode alterar esta aprovação.',
    )
  }
}

function canMockReadVersion(dados: Approval): boolean {
  if (!useMocks || !isMockUserActive(mockOperator.userId)) {
    return false
  }

  if (getMockOperatorRole() === 'ADMIN' || isMockOwner(dados)) {
    return true
  }

  return (
    dados.versaoStatus !== 'EM_PREPARACAO' &&
    dados.aprovadores.some(a => a.id === mockOperator.userId)
  )
}

function getVisibleMockApproval(id: number): Approval | undefined {
  const atual = approvals.find(a => a.id === id)

  if (!atual) return undefined
  if (canMockReadVersion(atual)) return atual

  // Retorna somente a última fotografia autorizada,
  // nunca os dados da preparação atual.
  return versions
    .filter(v =>
      v.approvalId === id &&
      canMockReadVersion(v.dados),
    )
    .sort((a, b) => b.numero - a.numero)[0]?.dados
}

function validateMockRead(id: number): Approval {
  const dados = getVisibleMockApproval(id)

  if (!dados) {
    throw new Error('Aprovação não encontrada ou acesso não autorizado.')
  }

  return dados
}

export const ApprovalService = {

  canManage(approval: Approval): boolean {
    // REAL: utilizar permissões calculadas pelo backend.
    // Até a integração ser implementada, não liberar ações reais.
    return isMockOwner(approval)
  },

  async getAttachments(
    approvalId: number,
    versaoId: number,
  ): Promise<ApprovalAttachment[]> {
    if (!useMocks) {
      // API REAL: consultar anexos com autorização por versão.
      throw new Error('Consulta de anexos na API ainda não implementada.')
    }

    const atual = approvals.find(a => a.id === approvalId)

    const dados = atual?.versaoId === versaoId
      ? atual
      : versions.find(v =>
          v.approvalId === approvalId &&
          v.versaoId === versaoId,
        )?.dados

    if (!dados || !canMockReadVersion(dados)) {
      throw new Error('Versão não encontrada ou acesso não autorizado.')
    }

    return structuredClone(
      attachments.filter(item =>
        item.approvalId === approvalId &&
        item.versaoId === versaoId,
      ),
    )
  },

  async addAttachment(
    approvalId: number,
    versaoId: number,
    file: File,
  ): Promise<void> {
    if (!useMocks) {
      // API REAL: enviar multipart/form-data e validar conteúdo no backend.
      throw new Error('Upload na API ainda não implementado.')
    }

    const approval = approvals.find(item => item.id === approvalId)

    if (!approval || approval.versaoId !== versaoId) {
      throw new Error('Versão não encontrada.')
    }

    validateMockOwner(approval)

    if (approval.versaoStatus !== 'EM_PREPARACAO') {
      throw new Error('Anexos só podem ser adicionados durante a preparação.')
    }

    const allowed = [
      'pdf', 'xls', 'xlsx', 'xlsm', 'csv', 'doc', 'docx',
      'jpg', 'jpeg', 'png', 'gif', 'bmp', 'tif', 'tiff',
    ]
    const extension = file.name.split('.').pop()?.toLowerCase()

    if (!extension || !allowed.includes(extension)) {
      throw new Error('Tipo de arquivo não permitido.')
    }

    if (file.size === 0 || file.size > 10 * 1024 * 1024) {
      throw new Error('O arquivo deve ter conteúdo e no máximo 10 MB.')
    }

    attachments.push({
      id: crypto.randomUUID(),
      approvalId,
      versaoId,
      nomeArquivo: file.name,
      tamanhoBytes: file.size,
      dataCriacao: new Date().toISOString(),
    })
  },

  getTestApproverId(): string {
    return useMocks ? mockApproverId : ''
  },

  setTestApprover(id: string): void {
    if (!useMocks) throw new Error('Troca disponível apenas no modo mock.')

    if (!approversMock.some(item => item.id === id)) {
      throw new Error('Aprovador inválido.')
    }

    setMockApproverId(id)
  },

  async removeAttachment(
    approvalId: number,
    versaoId: number,
    attachmentId: string,
  ): Promise<void> {
    if (!useMocks) {
      // API REAL: remover anexo com autorização no backend.
      throw new Error('Remoção na API ainda não implementada.')
    }

    const approval = approvals.find(item => item.id === approvalId)

    if (
      !approval ||
      approval.versaoId !== versaoId ||
      approval.versaoStatus !== 'EM_PREPARACAO'
    ) {
      throw new Error('A remoção exige uma versão em preparação.')
    }

    validateMockOwner(approval)

    const index = attachments.findIndex(item =>
      item.id === attachmentId &&
      item.approvalId === approvalId &&
      item.versaoId === versaoId,
    )

    if (index < 0) throw new Error('Anexo não encontrado.')

    attachments.splice(index, 1)
  },

  async getHistory(approvalId: number): Promise<ApprovalHistory[]> {
    if (!useMocks) {
      // API REAL: retornar eventos das versões autorizadas pelo backend.
      throw new Error('Histórico na API ainda não implementado.')
    }

    validateMockRead(approvalId)

    const atual = approvals.find(a => a.id === approvalId)

    return structuredClone(
      history
        .filter(item => {
          if (item.approvalId !== approvalId) return false

          const dados = atual?.versaoId === item.versaoId
            ? atual
            : versions.find(v =>
                v.approvalId === approvalId &&
                v.versaoId === item.versaoId,
              )?.dados

          return dados !== undefined && canMockReadVersion(dados)
        })
        .sort((a, b) => b.dataEvento.localeCompare(a.dataEvento)),
    )
  },

  async getAll(status?: ApprovalStatus): Promise<Approval[]> {
    if (!useMocks) {
      // API REAL: implementar consulta utilizando services/api.ts.
      throw new Error('Consulta de aprovações na API ainda não implementada.')
    }

    const visiveis = approvals
      .map(item => getVisibleMockApproval(item.id))
      .filter((item): item is Approval => item !== undefined)
      .filter(item => !status || item.status === status)

    return structuredClone(visiveis)
  },

  async getById(id: number): Promise<Approval> {
    if (!useMocks) {
      // API REAL: implementar consulta por ID.
      throw new Error('Detalhes da aprovação na API ainda não implementados.')
    }

    const approval = approvals.find(item => item.id === id)

    if (!approval) {
      throw new Error('Aprovação não encontrada.')
    }

    return structuredClone(validateMockRead(id))
  },

  async getApprovers(search = ''): Promise<Approver[]> {
    if (!useMocks) {
      // API REAL: implementar pesquisa de aprovadores.
      throw new Error('Pesquisa de aprovadores na API ainda não implementada.')
    }

    const term = search.trim().toLocaleLowerCase('pt-BR')

    return structuredClone(
      getCurrentMockApprovers().filter(item =>
        isMockUserActive(item.id) &&
        `${item.nome} ${item.email} ${item.funcao}`
          .toLocaleLowerCase('pt-BR')
          .includes(term),
      ),
    )
  },

  async send(id: number, approverIds: string[]): Promise<void> {
    if (!useMocks) {
      // API REAL: implementar envio utilizando services/api.ts.
      throw new Error('Envio na API ainda não implementado.')
    }

    const approval = approvals.find(item => item.id === id)

    if (!approval) throw new Error('Aprovação não encontrada.')

    validateMockOwner(approval)

    if (approval.status !== 'NAO_ENVIADO' || approval.versaoStatus !== 'EM_PREPARACAO') {
      throw new Error('A operação exige uma versão em preparação.')
    }

    const ids = new Set(approverIds)

    if (ids.size !== approverIds.length) {
      throw new Error('Existem aprovadores duplicados.')
    }

    if (ids.has(approval.orcamentistaId)) {
      throw new Error('O orçamentista não pode aprovar o próprio orçamento.')
    }

    const selected = getCurrentMockApprovers().filter(item => ids.has(item.id))

    if (selected.some(user => !isMockUserActive(user.id))) {
      throw new Error('Substitua os aprovadores desativados.')
    }

    approval.quantidadeMinimaAprovadores = minimoAprovadores(
      approval.tipoValor,
      approval.valorTotal,
    )

    if (selected.length !== ids.size) {
      throw new Error('Aprovador inválido.')
    }

    if (selected.length < approval.quantidadeMinimaAprovadores) {
      throw new Error(
        `Selecione pelo menos ${approval.quantidadeMinimaAprovadores} aprovador(es).`,
      )
    }

    // MOCK: sem revalidação Microsoft Graph ou notificações reais.
    approval.aprovadores = selected.map(item => ({
      ...item,
      decisao: 'PENDENTE',
    }))
    approval.status = 'AGUARDANDO_APROVACAO'
    approval.versaoStatus = 'ENVIADA'
    approval.dataEnvio = new Date().toISOString()

    history.push({
      id: crypto.randomUUID(),
      approvalId: id,
      acao: 'ENVIADA',
      versaoId: approval.versaoId,
      descricao: `Versão ${approval.versaoNumero} enviada para ${selected.length} aprovador(es).`,
      responsavel: 'Orçamentista demonstrativo',
      dataEvento: approval.dataEnvio,
    })

    versions.push({
      approvalId: approval.id,
      versaoId: approval.versaoId,
      numero: approval.versaoNumero,
      dados: structuredClone(approval),
    })

  },

  async decide(
    id: number,
    versaoId: number,
    decisao: 'APROVADO' | 'REJEITADO',
    comentario = '',
  ): Promise<void> {
    if (!useMocks) {
      // API REAL: enviar decisão sem informar o ID do aprovador.
      throw new Error('Decisão na API ainda não implementada.')
    }

    const approval = approvals.find(item => item.id === id)

    if (!approval) throw new Error('Aprovação não encontrada.')

    if (approval.versaoId !== versaoId) {
      throw new Error('A versão mudou. Atualize a aprovação antes de decidir.')
    }

    if (
      approval.status !== 'AGUARDANDO_APROVACAO' ||
      approval.versaoStatus !== 'ENVIADA'
    ) {
      throw new Error('Esta versão não permite decisões.')
    }

    if (!isMockUserActive(mockApproverId)) {
      throw new Error('Usuário desativado não pode registrar decisões.')
    }

    const approver = approval.aprovadores.find(
      item => item.id === mockApproverId,
    )

    if (!approver) throw new Error('Você não é aprovador desta versão.')
    if (approver.decisao !== 'PENDENTE') {
      throw new Error('Sua decisão já foi registrada.')
    }

    const text = comentario.trim()

    if (decisao === 'REJEITADO' && !text) {
      throw new Error('Informe o motivo da rejeição.')
    }

    const now = new Date().toISOString()

    approver.decisao = decisao
    approver.comentario = text || undefined
    approver.dataDecisao = now

    if (decisao === 'REJEITADO') {
      approval.status = 'REJEITADO'
      approval.versaoStatus = 'REJEITADA'
      approval.dataEncerramento = now
    } else if (approval.aprovadores.every(a => a.decisao === 'APROVADO')) {
      approval.status = 'APROVADO'
      approval.versaoStatus = 'APROVADA'
      approval.dataEncerramento = now
    }

    const snapshot = versions.find(v => v.versaoId === approval.versaoId)
    if (snapshot) snapshot.dados = structuredClone(approval)

    history.push({
      id: crypto.randomUUID(),
      approvalId: id,
      acao: 'DECISAO_REGISTRADA',
      versaoId: approval.versaoId,
      descricao: `Versão ${approval.versaoNumero}: ${decisao}.${text ? ` Comentário: ${text}` : ''}`,
      responsavel: approver.nome,
      dataEvento: now,
    })
  },

  async canDecide(id: number, versaoId: number): Promise<boolean> {
    if (!useMocks) {
      // API REAL: consultar permissão retornada pelo backend.
      throw new Error('Consulta de permissão ainda não implementada.')
    }

    const approval = approvals.find(item => item.id === id)

    

   return isMockUserActive(mockApproverId) && 
    approval?.versaoId === versaoId &&
    approval.status === 'AGUARDANDO_APROVACAO' &&
    approval.versaoStatus === 'ENVIADA' &&
    approval.aprovadores.some(
      a => a.id === mockApproverId && a.decisao === 'PENDENTE',
    )
  },

  async updatePreparation(
    versaoId: number,
    data: UpdatePreparationRequest,
  ): Promise<void> {
    if (!useMocks) {
      /*
      await api.put(
        `/approval/versoes/${versaoId}/preparacao`,
        data,
      )
      return
      */

      throw new Error('Edição na API ainda desativada.')
    }

    const approval = approvals.find(item => item.versaoId === versaoId)

    if (!approval) throw new Error('Versão não encontrada.')

    validateMockOwner(approval)

    if (approval.versaoStatus !== 'EM_PREPARACAO') {
      throw new Error('Somente versões em preparação podem ser editadas.')
    }

    const ids = new Set(data.aprovadoresIds)

    if (ids.size !== data.aprovadoresIds.length) {
      throw new Error('Existem aprovadores duplicados.')
    }

    if (ids.has(approval.orcamentistaId)) {
      throw new Error('O orçamentista não pode aprovar o próprio orçamento.')
    }

    const selected = getCurrentMockApprovers().filter(item => ids.has(item.id))

    if (selected.some(user => !isMockUserActive(user.id))) {
      throw new Error('Substitua os aprovadores desativados.')
    }

    if (selected.length !== ids.size) {
      throw new Error('Um ou mais aprovadores são inválidos.')
    }

    const textos = {
      comparativo: data.comparativo ?? '',
      premissas: data.premissas ?? '',
      observacoes: data.observacoes ?? '',
    }

    const anteriores = JSON.stringify({
      aprovadoresIds: approval.aprovadores.map(a => a.id).sort(),
      comparativo: approval.comparativo,
      premissas: approval.premissas,
      observacoes: approval.observacoes,
    })

    const novos = JSON.stringify({
      aprovadoresIds: [...ids].sort(),
      ...textos,
    })

    if (anteriores === novos) return

    Object.assign(approval, textos)

    approval.aprovadores = selected.map(item => ({
      ...item,
      decisao: 'PENDENTE' as const,
    }))

    history.push({
      id: crypto.randomUUID(),
      approvalId: approval.id,
      acao: 'PREPARACAO_ALTERADA',
      versaoId: approval.versaoId,
      descricao: 'Aprovadores ou campos opcionais alterados.',
      responsavel: 'Orçamentista demonstrativo',
      dataEvento: new Date().toISOString(),
    })
  },

  async cancel(id: number, motivo: string): Promise<void> {
    if (!useMocks) {
      // API REAL: implementar cancelamento com usuário autenticado.
      throw new Error('Cancelamento na API ainda não implementado.')
    }

    const approval = approvals.find(item => item.id === id)
    const reason = motivo.trim()

    if (!approval) throw new Error('Aprovação não encontrada.')

    validateMockOwner(approval)
    
    if (
      approval.status !== 'AGUARDANDO_APROVACAO' ||
      approval.versaoStatus !== 'ENVIADA'
    ) {
      throw new Error('Somente versões aguardando aprovação podem ser canceladas.')
    }

    if (!reason) throw new Error('Informe o motivo do cancelamento.')

    const now = new Date().toISOString()

    approval.status = 'NAO_ENVIADO'
    approval.versaoStatus = 'CANCELADA'
    approval.motivoCancelamento = reason
    approval.dataEncerramento = now

    const snapshot = versions.find(v => v.versaoId === approval.versaoId)
    if (snapshot) snapshot.dados = structuredClone(approval)

    // Decisões preservadas, mas sem efeito na versão cancelada.
    history.push({
      id: crypto.randomUUID(),
      approvalId: id,
      acao: 'CANCELADA',
      versaoId: approval.versaoId,
      descricao: `Versão ${approval.versaoNumero} cancelada. Motivo: ${reason}`,
      responsavel: 'Orçamentista demonstrativo',
      dataEvento: now,
    })
  },

  async getVersions(approvalId: number) {
    if (!useMocks) {
      // API REAL: consultar fotografias das versões.
      throw new Error('Consulta de versões na API ainda não implementada.')
    }

    validateMockRead(approvalId)

    return structuredClone(
      versions
        .filter(item =>
          item.approvalId === approvalId &&
          canMockReadVersion(item.dados),
        )
        .sort((a, b) => b.numero - a.numero),
    )
  },

  async prepareNewVersion(id: number): Promise<void> {
    if (!useMocks) {
      // API REAL: a nova versão será criada pelo recebimento do CRM.
      throw new Error('Aguarde o orçamento atualizado do CRM.')
    }

    const approval = approvals.find(item => item.id === id)

    if (!approval) throw new Error('Aprovação não encontrada.')

    if (
      approval.versaoStatus !== 'CANCELADA' &&
      approval.versaoStatus !== 'REJEITADA'
    ) {
      throw new Error('Somente versões canceladas ou rejeitadas podem ser retomadas.')
    }

    const previousAttachments = attachments.filter(item =>
      item.approvalId === approval.id &&
      item.versaoId === approval.versaoId,
    )

    // MOCK: simula recebimento do CRM, reutilizando o orçamento atual.
    approval.versaoId = Math.max(
      0,
      ...approvals.map(item => item.versaoId),
      ...versions.map(item => item.versaoId),
    ) + 1

    approval.versaoNumero += 1
    approval.status = 'NAO_ENVIADO'
    approval.versaoStatus = 'EM_PREPARACAO'
    approval.quantidadeMinimaAprovadores = minimoAprovadores(
      approval.tipoValor,
      approval.valorTotal,
    )
    approval.dataEnvio = undefined
    approval.dataEncerramento = undefined
    approval.motivoCancelamento = undefined

    approval.aprovadores = approval.aprovadores.map(item => ({
      ...item,
      decisao: 'PENDENTE',
      comentario: undefined,
      dataDecisao: undefined,
    }))

    attachments.push(
      ...previousAttachments.map(item => ({
        ...item,
        id: crypto.randomUUID(),
        versaoId: approval.versaoId,
        dataCriacao: new Date().toISOString(),
      })),
    )
  },
}