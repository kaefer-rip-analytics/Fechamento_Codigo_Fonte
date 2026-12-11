export type Roles = 'ADMIN' | 'ORCAMENTISTA' | 'APROVADOR' | 'NAO_AUTORIZADO'

export const roles: Roles[] = [
  'ADMIN',
  'ORCAMENTISTA',
  'APROVADOR',
  'NAO_AUTORIZADO',
]

export const roleLabels: Record<Roles, string> = {
  ADMIN: 'Administrador',
  ORCAMENTISTA: 'Orçamentista',
  APROVADOR: 'Aprovador',
  NAO_AUTORIZADO: 'Não autorizado',
}

export function roleLabel(role: string): string {
  return roleLabels[role as Roles] ?? role
}
