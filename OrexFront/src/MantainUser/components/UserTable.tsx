import { motion } from 'framer-motion'
import { Pencil, Power, History, Users } from 'lucide-react'
import ApproverAvatar from '@/components/ApproverAvatar'
import { RoleBadge, UserStatusBadge } from './UserBadges'
import type { User } from '../types/user'

interface Props {
  users: User[]
  onEditar: (user: User) => void
  onAlterarStatus: (user: User) => void
  onHistorico: (user: User) => void
}

const ACTION =
  'inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900'

export function UserTable({
  users,
  onEditar,
  onAlterarStatus,
  onHistorico,
}: Props) {
  if (users.length === 0) {
    return (
      <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white p-12 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100">
          <Users className="h-6 w-6 text-slate-400" />
        </div>
        <div className="font-display font-bold text-slate-900">Nenhum usuário encontrado</div>
        <div className="mt-1 text-sm text-slate-500">Ajuste os filtros ou cadastre um novo usuário.</div>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white" data-testid="user-table">
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr className="text-left text-[10px] font-bold uppercase tracking-widest text-slate-400">
              <th className="px-5 py-3">Usuário</th>
              <th className="px-5 py-3">Função</th>
              <th className="px-5 py-3">Perfil</th>
              <th className="px-5 py-3">Situação</th>
              <th className="px-5 py-3 text-right">Ações</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {users.map((user, i) => (
              <motion.tr
                key={user.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="transition hover:bg-slate-50"
                data-testid={`user-row-${user.id}`}
              >
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <ApproverAvatar
                      nome={user.nome}
                      className={`h-9 w-9 text-xs ${user.ativo ? '' : 'opacity-50'}`}
                    />
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-slate-900">{user.nome}</div>
                      <div className="truncate text-xs text-slate-500">{user.email}</div>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3 text-slate-700">{user.funcao || '—'}</td>
                <td className="px-5 py-3">
                  <div className="flex flex-wrap gap-1">
                    {user.roles.map((role) => (
                      <RoleBadge key={role} role={role} />
                    ))}
                  </div>
                </td>
                <td className="px-5 py-3">
                  <UserStatusBadge ativo={user.ativo} />
                </td>
                <td className="px-5 py-3">
                  <div className="flex justify-end gap-1">
                    <button
                      type="button"
                      title="Editar"
                      aria-label={`Editar ${user.nome}`}
                      onClick={() => onEditar(user)}
                      className={ACTION}
                      data-testid={`btn-editar-${user.id}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      title={user.ativo ? 'Desativar' : 'Reativar'}
                      aria-label={`${user.ativo ? 'Desativar' : 'Reativar'} ${user.nome}`}
                      onClick={() => onAlterarStatus(user)}
                      className={`${ACTION} ${user.ativo ? 'hover:bg-rose-50 hover:text-rose-700' : 'hover:bg-emerald-50 hover:text-emerald-700'}`}
                      data-testid={`btn-status-${user.id}`}
                    >
                      <Power className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      title="Histórico"
                      aria-label={`Histórico de ${user.nome}`}
                      onClick={() => onHistorico(user)}
                      className={ACTION}
                      data-testid={`btn-historico-${user.id}`}
                    >
                      <History className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
