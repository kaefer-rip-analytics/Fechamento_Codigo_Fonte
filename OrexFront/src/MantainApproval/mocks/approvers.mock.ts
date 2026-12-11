import type { Approver } from '../types/approval'

// MOCK: substituir pela pesquisa de aprovadores na API (usuários do AD via StarRocks).
export const orcamentistaMock: Approver = {
  id: 'mock-orcamentista-1',
  nome: 'Orçamentista Demonstrativo',
  email: 'orcamentista@example.com',
  funcao: 'Orçamentista',
}

// Segundo orçamentista: cada um vê só os próprios orçamentos.
export const orcamentista2Mock: Approver = {
  id: 'mock-orcamentista-2',
  nome: 'Beatriz Almeida',
  email: 'beatriz@example.com',
  funcao: 'Orçamentista',
}

export const orcamentistasMock: Approver[] = [orcamentistaMock, orcamentista2Mock]

export const approversMock: Approver[] = [
  {
    id: 'mock-aprovador-0',
    nome: 'Carlos Silva',
    email: 'carlos@example.com',
    funcao: 'Diretor Operacional',
  },
  {
    id: 'mock-aprovador-1',
    nome: 'Ana Souza',
    email: 'ana@example.com',
    funcao: 'Gerente Financeira',
  },
  {
    id: 'mock-aprovador-2',
    nome: 'Roberto Mendes',
    email: 'roberto@example.com',
    funcao: 'Head de Engenharia',
  },
  {
    id: 'mock-aprovador-3',
    nome: 'Fernanda Lima',
    email: 'fernanda@example.com',
    funcao: 'Controladoria',
  },
  {
    id: 'mock-aprovador-4',
    nome: 'Paulo Ribeiro',
    email: 'paulo@example.com',
    funcao: 'COO',
  },
  {
    id: 'mock-aprovador-5',
    nome: 'Juliana Costa',
    email: 'juliana@example.com',
    funcao: 'Gerente Comercial',
  },
]

// MOCK: adicione IDs aqui para simular desativação no OREX.
export const inactiveMockUserIds = new Set<string>()

export function isMockUserActive(id: string): boolean {
  return (
    approversMock.some(user => user.id === id) &&
    !inactiveMockUserIds.has(id)
  )
}