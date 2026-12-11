import type { User } from '../types/user'
import {
  approversMock,
  orcamentistaMock,
} from '../../MantainApproval/mocks/approvers.mock'

export type MockUserRole =
  | 'ADMIN'
  | 'ORCAMENTISTA'
  | 'APROVADOR'
  | 'NAO_AUTORIZADO'

export const mockAdminId = 'mock-admin-1'

const dataCadastro = new Date().toISOString()

// Estado compartilhado em memória.
// Recarregar a página restaura os dados iniciais.
const users: User[] = [
  {
    id: mockAdminId,
    nome: 'Administrador demonstrativo',
    email: 'admin@example.com',
    funcao: 'Administrador',
    roles: ['ADMIN'],
    ativo: true,
    dtCadastro: dataCadastro,
  },
  ...approversMock.map(user => ({
    id: user.id,
    nome: user.nome,
    email: user.email,
    funcao: user.funcao,
    roles: [
      user.id === orcamentistaMock.id
        ? 'ORCAMENTISTA'
        : 'NAO_AUTORIZADO',
    ],
    ativo: true,
    dtCadastro: dataCadastro,
  })),
]

export function getMockUsers(): User[] {
  return structuredClone(users)
}

export function getMockUser(id: string): User | undefined {
  const user = users.find(item => item.id === id)
  return user ? structuredClone(user) : undefined
}

export function saveMockUser(user: User): void {
  if (import.meta.env.VITE_USE_APPROVAL_MOCKS !== 'true') {
    throw new Error('Cadastro mock indisponível no modo real.')
  }

  const index = users.findIndex(item => item.id === user.id)

  if (index < 0) {
    throw new Error('Usuário mock não encontrado.')
  }

  const perfis: MockUserRole[] = [
    'ADMIN',
    'ORCAMENTISTA',
    'APROVADOR',
    'NAO_AUTORIZADO',
  ]

  if (
    user.roles.length !== 1 ||
    !perfis.some(perfil => perfil === user.roles[0])
  ) {
    throw new Error('Informe exatamente um perfil válido.')
  }

  users[index] = structuredClone({
    ...user,
    dtAtualizacao: new Date().toISOString(),
  })
}
