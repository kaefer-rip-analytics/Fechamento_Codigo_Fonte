// MOCK DE DESENVOLVIMENTO.
// Troca de usuário sem senha (endpoint /api/dev do backend), para ver o sistema por perfil.
// Para remover: apague a pasta src/MantainAuth/dev/. O DevUserSwitchSlot deixa de exibir sozinho.
import { useEffect, useMemo, useState } from 'react'
import { FlaskConical, Loader2 } from 'lucide-react'
import { api } from '../../services/api'
import { getAuthenticatedUser, salvarSessao } from '../services/AuthService'
import type { LoginResponse } from '../types/auth'
import { roleLabel, roles } from '../../MantainUser/types/roles'
import { RoleBadge } from '../../MantainUser/components/UserBadges'
import { selectClass } from '../../MantainUser/lib/ui'

interface DevUser {
  id: string
  nome: string
  email: string
  funcao: string | null
  roles: string[]
}

interface Props {
  variant: 'sidebar' | 'login'
}

const SEM_PERFIL = 'SEM_PERFIL'

export default function DevUserSwitcher({ variant }: Props) {
  const atual = getAuthenticatedUser()
  const [usuarios, setUsuarios] = useState<DevUser[]>([])
  const [carregando, setCarregando] = useState(true)
  const [trocando, setTrocando] = useState(false)
  const [erro, setErro] = useState('')
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    api
      .get<DevUser[]>('/dev/usuarios')
      .then(response => {
        setUsuarios(response.data)
        setErro('')
      })
      .catch(error => {
        const status = error?.response?.status
        setErro(
          status === 404
            ? 'Troca de usuário desligada no backend (Demo:TrocaUsuario ou ambiente fora de Development).'
            : status
              ? `Falha ao listar usuários (HTTP ${status}).`
              : 'API inacessível (reiniciando, túnel fora do ar ou CORS).',
        )
      })
      .finally(() => setCarregando(false))
  }, [tentativa])

  function tentarNovamente() {
    setCarregando(true)
    setErro('')
    setTentativa(valor => valor + 1)
  }

  const grupos = useMemo(() => {
    const ordem = [...roles, SEM_PERFIL]
    return ordem
      .map(perfil => ({
        perfil,
        itens: usuarios.filter(user =>
          perfil === SEM_PERFIL ? user.roles.length === 0 : user.roles.includes(perfil),
        ),
      }))
      .filter(grupo => grupo.itens.length > 0)
  }, [usuarios])

  async function trocar(userId: string) {
    if (!userId || userId === atual?.userId) return

    try {
      setTrocando(true)
      setErro('')
      const response = await api.post<LoginResponse>(`/dev/entrar/${userId}`)
      salvarSessao(response.data)
      window.location.assign('/')
    } catch {
      setErro('Não foi possível entrar com esse usuário.')
      setTrocando(false)
    }
  }

  const escuro = variant === 'sidebar'

  return (
    <div
      className={
        escuro
          ? 'rounded-xl border border-amber-200 bg-amber-50 p-3'
          : 'mt-6 rounded-xl border border-dashed border-amber-300 bg-amber-50 p-4'
      }
      data-testid="dev-user-switcher"
    >
      <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-amber-700">
        <FlaskConical className="h-3.5 w-3.5" />
        Ver como · DEV
        {trocando && <Loader2 className="ml-auto h-3.5 w-3.5 animate-spin" />}
      </div>

      {atual && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="truncate text-xs font-semibold text-slate-800">{atual.nome}</span>
          {atual.roles.map(role => (
            <RoleBadge key={role} role={role} />
          ))}
        </div>
      )}

      <select
        className={`${selectClass} mt-2`}
        value=""
        disabled={carregando || trocando || usuarios.length === 0}
        onChange={event => trocar(event.target.value)}
        data-testid="dev-user-select"
        aria-label="Entrar como outro usuário"
      >
        <option value="">{carregando ? 'Carregando usuários…' : 'Entrar como…'}</option>
        {grupos.map(grupo => (
          <optgroup
            key={grupo.perfil}
            label={grupo.perfil === SEM_PERFIL ? 'Sem perfil' : roleLabel(grupo.perfil)}
          >
            {grupo.itens.map(user => (
              <option key={`${grupo.perfil}-${user.id}`} value={user.id} disabled={user.id === atual?.userId}>
                {user.nome}
                {user.funcao ? ` · ${user.funcao}` : ''}
              </option>
            ))}
          </optgroup>
        ))}
      </select>

      {erro && (
        <p className="mt-2 text-xs text-rose-700">
          {erro}{' '}
          {usuarios.length === 0 && !carregando && (
            <button type="button" className="font-semibold underline" onClick={tentarNovamente}>
              Tentar novamente
            </button>
          )}
        </p>
      )}
    </div>
  )
}
