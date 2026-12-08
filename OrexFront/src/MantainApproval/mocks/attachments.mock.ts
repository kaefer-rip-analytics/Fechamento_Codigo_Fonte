import type { ApprovalAttachment } from '../types/approval'

// MOCK: metadados demonstrativos. Não existe arquivo físico.
export const attachmentsMock: ApprovalAttachment[] = [
  {
    id: 'mock-anexo-1',
    approvalId: 1,
    versaoId: 1,
    nomeArquivo: 'Comparativo.pdf',
    tamanhoBytes: 245_760,
    dataCriacao: '2026-12-01T12:00:00Z',
  },
]
