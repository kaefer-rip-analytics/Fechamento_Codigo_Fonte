import { isAxiosError } from 'axios'
import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Users, UserCheck, UserX, ShieldCheck, type LucideIcon } from 'lucide-react'
import { UserFilters } from '../components/UserFilters'
import { UserForm } from '../components/UserForm'
import { UserTable } from '../components/UserTable'
import { UserStatusDialog } from '../components/UserStatusDialog'
import { useUpdateUser } from '../hooks/useUpdateUser'
import { useCreateUser } from '../hooks/useCreateUser'
import { useChangeUserStatus } from '../hooks/useChangeUserStatus'
import { useUser } from '../hooks/useUser'
import type { UserFilters as Filtros } from '../services/MantainUserService'
import type { User } from '../types/user'
import type { UserFormData } from '../schemas/userSchema'
import { HistoryPanel } from '../../MantainHistory/components/HistoryPanel'

function mensagemErro(error: unknown, fallback: string): string {
  if (isAxiosError(error)) {
    const resposta = error.response?.data

    if (typeof resposta === 'string' && resposta) return resposta
    if (resposta?.mensagem) return resposta.mensagem
  }

  return error instanceof Error && error.message ? error.message : fallback
}

interface Kpi {
  label: string
  valor: number
  icon: LucideIcon
  cor: string
}

export function MantainUserPage() {
  const [filtros, setFiltros] = useState<Filtros>({
    nome: '',
    email: '',
    role: '',
    ativo: '',
  })

  const [userSelecionado, setUserSelecionado] = useState<User | null>(null)
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [userStatus, setUserStatus] = useState<User | null>(null)
  const [userHistorico, setUserHistorico] = useState<User | null>(null)

  const filtrosMemoizados = useMemo(() => filtros, [filtros])

  const { users, carregando, erro, recarregar } = useUser(filtrosMemoizados)
  const { criar, carregando: criando } = useCreateUser()
  const { atualizar, carregando: atualizando } = useUpdateUser()
  const { alterarStatus, carregando: alterandoStatus } = useChangeUserStatus()

  const kpis: Kpi[] = useMemo(() => [
    { label: 'Usuários', valor: users.length, icon: Users, cor: '#2563eb' },
    { label: 'Ativos', valor: users.filter(u => u.ativo).length, icon: UserCheck, cor: '#10b981' },
    { label: 'Inativos', valor: users.filter(u => !u.ativo).length, icon: UserX, cor: '#ef4444' },
    { label: 'Administradores', valor: users.filter(u => u.roles.includes('ADMIN')).length, icon: ShieldCheck, cor: '#4f46e5' },
  ], [users])

  async function salvar(dados: UserFormData) {
    try {
      if (userSelecionado) {
        await atualizar(userSelecionado.id, dados)
        toast.success('Usuário atualizado')
      } else {
        await criar({
          nome: dados.nome,
          email: dados.email,
          role: dados.role,
          ativo: dados.ativo,
          funcao: dados.funcao,
          password: dados.password,
        })
        toast.success('Usuário cadastrado')
      }

      fecharFormulario()
      await recarregar()
    } catch (error: unknown) {
      toast.error(mensagemErro(error, 'Não foi possível salvar o usuário.'))
    }
  }

  async function confirmarAlteracaoStatus(user: User, motivo: string) {
    const novoStatus = !user.ativo

    try {
      await alterarStatus(user.id, novoStatus, motivo)
      toast.success(novoStatus ? 'Usuário reativado' : 'Usuário desativado')
      setUserStatus(null)
      await recarregar()
    } catch (error: unknown) {
      toast.error(mensagemErro(error, 'Não foi possível alterar o status.'))
    }
  }

  function novoUser() {
    setUserSelecionado(null)
    setMostrarFormulario(true)
  }

  function editarUser(user: User) {
    setUserSelecionado(user)
    setMostrarFormulario(true)
  }

  function fecharFormulario() {
    setMostrarFormulario(false)
    setUserSelecionado(null)
  }

  return (
    <div className="mx-auto max-w-7xl p-4 md:p-8" data-testid="usuarios-page">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <div className="mb-2 flex items-center gap-2 text-slate-500">
          <Users className="h-4 w-4" />
          <span className="text-xs font-bold uppercase tracking-widest">Administração</span>
        </div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900 md:text-4xl">
          Manter usuários
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Cadastre usuários, defina perfis de acesso e controle a situação de cada conta.
        </p>
      </motion.div>

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((k, i) => {
          const Icon = k.icon

          return (
            <motion.div
              key={k.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5"
              data-testid={`kpi-usuarios-${i}`}
            >
              <div
                aria-hidden="true"
                className="absolute -right-8 -top-8 h-28 w-28 rounded-full opacity-10"
                style={{ backgroundColor: k.cor }}
              />
              <div className="relative flex items-center gap-3">
                <span
                  className="flex h-11 w-11 items-center justify-center rounded-xl text-white shadow-md"
                  style={{ backgroundColor: k.cor }}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{k.label}</div>
                  <div className="font-display text-2xl font-extrabold text-slate-900">{k.valor}</div>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>

      <UserFilters
        filtros={filtros}
        total={users.length}
        onChange={setFiltros}
        onNovo={novoUser}
      />

      {erro && (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700" role="alert">
          {erro}
        </div>
      )}

      {carregando ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          Carregando usuários...
        </div>
      ) : (
        <UserTable
          users={users}
          onEditar={editarUser}
          onAlterarStatus={setUserStatus}
          onHistorico={setUserHistorico}
        />
      )}

      <UserForm
        open={mostrarFormulario}
        user={userSelecionado}
        carregando={criando || atualizando}
        onSalvar={salvar}
        onOpenChange={(open) => !open && fecharFormulario()}
      />

      <UserStatusDialog
        key={userStatus?.id ?? 'none'}
        user={userStatus}
        carregando={alterandoStatus}
        onConfirmar={confirmarAlteracaoStatus}
        onOpenChange={(open) => !open && setUserStatus(null)}
      />

      {userHistorico && (
        <HistoryPanel
          entidade="Users"
          registroId={userHistorico.id}
          titulo={userHistorico.nome}
          onFechar={() => setUserHistorico(null)}
        />
      )}
    </div>
  )
}
