import { CheckCircle2, ShieldCheck, Calculator, BadgeCheck, Ban, XCircle, type LucideIcon } from 'lucide-react'
import { roleLabel, type Roles } from '../types/roles'

const ROLE_CFG: Record<Roles, { cls: string; icon: LucideIcon }> = {
  ADMIN: { cls: 'bg-indigo-50 text-indigo-700 border-indigo-200', icon: ShieldCheck },
  ORCAMENTISTA: { cls: 'bg-blue-50 text-blue-700 border-blue-200', icon: Calculator },
  APROVADOR: { cls: 'bg-amber-50 text-amber-700 border-amber-200', icon: BadgeCheck },
  NAO_AUTORIZADO: { cls: 'bg-slate-100 text-slate-600 border-slate-200', icon: Ban },
}

const BADGE = 'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold'

export function RoleBadge({ role }: { role: string }) {
  const cfg = ROLE_CFG[role as Roles] ?? ROLE_CFG.NAO_AUTORIZADO
  const Icon = cfg.icon

  return (
    <span className={`${BADGE} ${cfg.cls}`} data-testid={`role-badge-${role}`}>
      <Icon className="h-3 w-3" strokeWidth={2.5} />
      {roleLabel(role)}
    </span>
  )
}

export function UserStatusBadge({ ativo }: { ativo: boolean }) {
  const Icon = ativo ? CheckCircle2 : XCircle

  return (
    <span
      className={`${BADGE} ${
        ativo
          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
          : 'bg-rose-50 text-rose-700 border-rose-200'
      }`}
      data-testid={`user-status-${ativo ? 'ativo' : 'inativo'}`}
    >
      <Icon className="h-3 w-3" strokeWidth={2.5} />
      {ativo ? 'Ativo' : 'Inativo'}
    </span>
  )
}
