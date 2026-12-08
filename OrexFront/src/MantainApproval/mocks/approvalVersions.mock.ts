import type { ApprovalVersionSnapshot } from '../types/approval'
import { approvalsMock } from './approvals.mock'

// MOCK: fotografias das versões existentes, sem inventar versões anteriores.
export const approvalVersionsMock: ApprovalVersionSnapshot[] = approvalsMock
  .filter(item => item.versaoStatus !== 'EM_PREPARACAO')
  .map(item => ({
    approvalId: item.id,
    versaoId: item.versaoId,
    numero: item.versaoNumero,
    dados: structuredClone(item),
  }))
