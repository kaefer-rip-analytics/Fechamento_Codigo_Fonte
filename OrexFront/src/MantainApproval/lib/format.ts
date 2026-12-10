import type { Approval, ApprovalStatus } from '../types/approval'

export type ApprovalCounts = Record<ApprovalStatus, number>

export const emptyCounts = (): ApprovalCounts => ({
  NAO_ENVIADO: 0,
  AGUARDANDO_APROVACAO: 0,
  APROVADO: 0,
  REJEITADO: 0,
})

export const statusLabel: Record<ApprovalStatus, string> = {
  NAO_ENVIADO: 'Não enviado',
  AGUARDANDO_APROVACAO: 'Em aprovação',
  APROVADO: 'Aprovado',
  REJEITADO: 'Rejeitado',
}

export function formatBRL(value?: number | null): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value ?? 0)
}

export function formatDate(value?: string | null): string {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

export function formatPrazo({ prazo, tipoDuracao }: Pick<Approval, 'prazo' | 'tipoDuracao'>): string {
  const unit = tipoDuracao === 'MESES'
    ? (prazo === 1 ? 'mês' : 'meses')
    : (prazo === 1 ? 'dia' : 'dias')
  return `${prazo} ${unit}`
}

export function initials(nome: string): string {
  return nome
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase())
    .join('')
}

export function rejectionOf(approval: Approval) {
  return approval.aprovadores.find(item => item.decisao === 'REJEITADO')
}

export function errorMessage(err: unknown, fallback: string): string {
  return err instanceof Error && err.message ? err.message : fallback
}
