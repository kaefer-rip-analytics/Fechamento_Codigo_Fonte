import { approversMock, orcamentistaMock } from './approvers.mock'

// MOCK: identidade de teste, sem relação com o login real.
export let mockApproverId = approversMock[0]?.id ?? ''

export function setMockApproverId(id: string) {
  mockApproverId = id
}

/*
0 - Carlos Silva
1 - Ana Souza
2 - Roberto Mendes
3 - Fernanda Lima
4 - Paulo Ribeiro
5 - Juliana Costa
*/

type MockOperatorRole =
  | 'ADMIN'
  | 'ORCAMENTISTA'
  | 'APROVADOR'
  | 'NAO_AUTORIZADO'

// Ator das operações de preparação e cancelamento.
// Separado do seletor atual, que simula quem registra decisões.
export const mockOperator = {
  userId: orcamentistaMock.id,
  role: 'ORCAMENTISTA' as MockOperatorRole,
  ativo: true,
}