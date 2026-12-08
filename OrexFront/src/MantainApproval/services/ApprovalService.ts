import type { Approval, ApprovalStatus, Approver, ApprovalHistory, ApprovalAttachment} from '../types/approval'
import { approvalsMock, minimoAprovadores } from '../mocks/approvals.mock'
import { approversMock } from '../mocks/approvers.mock'
import { approvalHistoryMock } from '../mocks/approvalHistory.mock'
import { approvalVersionsMock } from '../mocks/approvalVersions.mock'
import { mockApproverId, setMockApproverId } from '../mocks/session.mock'
import { attachmentsMock } from '../mocks/attachments.mock'


const useMocks = import.meta.env.VITE_USE_APPROVAL_MOCKS === 'true'

// MOCK: estado em memória. Recarregar a página restaura os dados.
const approvals: Approval[] = structuredClone(approvalsMock)

// MOCK: histórico em memória, restaurado ao recarregar.
const history: ApprovalHistory[] = structuredClone(approvalHistoryMock)

// MOCK: versões preservadas até recarregar a página.
const versions = structuredClone(approvalVersionsMock)

// MOCK: substituir pela persistência de anexos na API.
const attachments: ApprovalAttachment[] = structuredClone(attachmentsMock)

export const ApprovalService = {

  async getAttachments(
    approvalId: number,
    versaoId: number,
  ): Promise<ApprovalAttachment[]> {
    if (!useMocks) {
      // API REAL: consultar anexos da versão.
      throw new Error('Consulta de anexos na API ainda não implementada.')
    }

    return structuredClone(
      attachments.filter(
        item => item.approvalId === approvalId && item.versaoId === versaoId,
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
      // API REAL: implementar consulta do histórico da aprovação.
      throw new Error('Histórico na API ainda não implementado.')
    }

    return structuredClone(
      history
        .filter(item => item.approvalId === approvalId)
        .sort((a, b) => b.dataEvento.localeCompare(a.dataEvento)),
    )
  },

  async getAll(status?: ApprovalStatus): Promise<Approval[]> {
    if (!useMocks) {
      // API REAL: implementar consulta utilizando services/api.ts.
      throw new Error('Consulta de aprovações na API ainda não implementada.')
    }

    return structuredClone(
      status ? approvals.filter(item => item.status === status) : approvals,
    )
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

    return structuredClone(approval)
  },

  async getApprovers(search = ''): Promise<Approver[]> {
    if (!useMocks) {
      // API REAL: implementar pesquisa de aprovadores.
      throw new Error('Pesquisa de aprovadores na API ainda não implementada.')
    }

    const term = search.trim().toLocaleLowerCase('pt-BR')

    return structuredClone(
      approversMock.filter(item =>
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

    const selected = approversMock.filter(item => ids.has(item.id))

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
    decisao: 'APROVADO' | 'REJEITADO',
    comentario = '',
  ): Promise<void> {
    if (!useMocks) {
      // API REAL: enviar decisão sem informar o ID do aprovador.
      throw new Error('Decisão na API ainda não implementada.')
    }

    const approval = approvals.find(item => item.id === id)

    if (!approval) throw new Error('Aprovação não encontrada.')

    if (
      approval.status !== 'AGUARDANDO_APROVACAO' ||
      approval.versaoStatus !== 'ENVIADA'
    ) {
      throw new Error('Esta versão não permite decisões.')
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
      descricao: `Versão ${approval.versaoNumero}: ${decisao}.${text ? ` Comentário: ${text}` : ''}`,
      responsavel: approver.nome,
      dataEvento: now,
    })
  },

  async canDecide(id: number): Promise<boolean> {
    if (!useMocks) {
      // API REAL: consultar permissão retornada pelo backend.
      throw new Error('Consulta de permissão ainda não implementada.')
    }

    const approval = approvals.find(item => item.id === id)

    return approval?.versaoStatus === 'ENVIADA' &&
      approval.aprovadores.some(
        a => a.id === mockApproverId && a.decisao === 'PENDENTE',
      ) === true
  },

  async cancelSend(id: number): Promise<void> {
    if (!useMocks) {
      // API REAL: implementar cancelamento do envio.
      throw new Error('Cancelamento na API ainda não implementado.')
    }

    const approval = approvals.find(item => item.id === id)

    if (!approval) throw new Error('Aprovação não encontrada.')
    if (approval.status !== 'AGUARDANDO_APROVACAO') {
      throw new Error('Somente envios aguardando aprovação podem ser cancelados.')
    }

    // MOCK: a versão enviada fica cancelada e uma nova versão volta à preparação,
    // mantendo comparativo, premissas e observações.
    approval.versaoId = Math.max(...approvals.map(item => item.versaoId)) + 1
    approval.versaoNumero += 1
    approval.status = 'NAO_ENVIADO'
    approval.aprovadores = []
    approval.dataEnvio = undefined
    approval.dataEncerramento = undefined

    const snapshot = versions.find(item => item.versaoId === approval.versaoId)

    if (snapshot) {
      snapshot.dados = structuredClone(approval)
    }
  },

  async updatePreparation(
    id: number,
    data: Pick<Approval, 'comparativo' | 'premissas' | 'observacoes'>,
  ): Promise<void> {
    if (!useMocks) {
      // API REAL: utilizar o endpoint de edição da preparação.
      throw new Error('Edição na API ainda não implementada.')
    }

    const approval = approvals.find(item => item.id === id)

    if (!approval) throw new Error('Aprovação não encontrada.')
    if (approval.status !== 'NAO_ENVIADO' || approval.versaoStatus !== 'EM_PREPARACAO') {
        throw new Error('Somente aprovações em preparação podem ser editadas.')
    }

    const changed =
      approval.comparativo !== data.comparativo ||
      approval.premissas !== data.premissas ||
      approval.observacoes !== data.observacoes

    if (!changed) return

    Object.assign(approval, data)

    history.push({
      id: crypto.randomUUID(),
      approvalId: id,
      acao: 'PREPARACAO_ALTERADA',
      descricao: 'Comparativo, Premissas ou Observações alterados.',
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

    // Decisões preservadas, mas sem efeito na versão cancelada.
    history.push({
      id: crypto.randomUUID(),
      approvalId: id,
      acao: 'CANCELADA',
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

    return structuredClone(
      versions
        .filter(item => item.approvalId === approvalId)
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