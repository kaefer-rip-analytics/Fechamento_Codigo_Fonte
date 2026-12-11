import type { ApprovalHistory } from '../types/approval'
import { approvalsMock } from './approvals.mock'
import { orcamentistasMock } from './approvers.mock'

// MOCK: eventos de envio das versões já enviadas.
export const approvalHistoryMock: ApprovalHistory[] = approvalsMock
  .filter(item =>
    item.versaoStatus !== 'EM_PREPARACAO' &&
    Boolean(item.dataEnvio),
  )
  .map(item => ({
    id: `mock-envio-${item.versaoId}`,
    approvalId: item.id,
    versaoId: item.versaoId,
    acao: 'ENVIADA' as const,
    descricao: `Versão ${item.versaoNumero} enviada aos aprovadores.`,
    responsavel:
      orcamentistasMock.find(pessoa => pessoa.id === item.orcamentistaId)?.nome ??
      'Orçamentista demonstrativo',
    dataEvento: item.dataEnvio!,
  }))
