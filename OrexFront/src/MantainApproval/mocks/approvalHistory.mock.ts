import type { ApprovalHistory } from '../types/approval'

// MOCK: substituir pela consulta de histórico na API.
export const approvalHistoryMock: ApprovalHistory[] = [
  {
    id: 'mock-historico-1',
    approvalId: 2,
    acao: 'ENVIADA',
    descricao: 'Aprovação enviada aos aprovadores.',
    responsavel: 'Orçamentista demonstrativo',
    dataEvento: '2026-12-02T12:00:00Z',
  },
]
