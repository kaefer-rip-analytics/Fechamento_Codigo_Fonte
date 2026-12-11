import { Search, Mail, UserPlus } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import type { UserFilters } from '../services/MantainUserService'
import { roles, roleLabels } from '../types/roles'
import { selectClass } from '../lib/ui'

interface Props {
  filtros: UserFilters
  total: number
  onChange: (filtros: UserFilters) => void
  onNovo: () => void
}

export function UserFilters({
  filtros,
  total,
  onChange,
  onNovo,
}: Props) {
  return (
    <div className="mb-4 rounded-2xl border border-slate-200 bg-white p-4" data-testid="user-filters">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-[1fr_1fr_200px_180px_auto]">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            className="pl-9"
            placeholder="Buscar por nome..."
            value={filtros.nome ?? ''}
            onChange={(event) => onChange({ ...filtros, nome: event.target.value })}
            data-testid="filter-nome"
          />
        </div>

        <div className="relative">
          <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            className="pl-9"
            placeholder="Buscar por e-mail..."
            value={filtros.email ?? ''}
            onChange={(event) => onChange({ ...filtros, email: event.target.value })}
            data-testid="filter-email"
          />
        </div>

        <select
          className={selectClass}
          value={filtros.role ?? ''}
          onChange={(event) => onChange({ ...filtros, role: event.target.value })}
          data-testid="filter-role"
        >
          <option value="">Todos os perfis</option>
          {roles.map((role) => (
            <option key={role} value={role}>
              {roleLabels[role]}
            </option>
          ))}
        </select>

        <select
          className={selectClass}
          value={String(filtros.ativo ?? '')}
          onChange={(event) => {
            const valor = event.target.value

            onChange({
              ...filtros,
              ativo: valor === '' ? '' : valor === 'true',
            })
          }}
          data-testid="filter-status"
        >
          <option value="">Todas as situações</option>
          <option value="true">Ativos</option>
          <option value="false">Inativos</option>
        </select>

        <Button onClick={onNovo} data-testid="btn-novo-usuario">
          <UserPlus className="mr-2 h-4 w-4" /> Novo usuário
        </Button>
      </div>

      <div className="mt-3 text-right font-mono text-sm text-slate-500">{total} usuário(s)</div>
    </div>
  )
}
