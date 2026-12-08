import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ApprovalService } from '../services/ApprovalService'
import type { Approval, Approver } from '../types/approval'

export function ApproversModal() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [approval, setApproval] = useState<Approval | null>(null)
  const [approvers, setApprovers] = useState<Approver[]>([])
  const [selected, setSelected] = useState<string[]>([])
  const [search, setSearch] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)

  useEffect(() => {
    let active = true

    Promise.all([
      ApprovalService.getById(Number(id)),
      ApprovalService.getApprovers(),
    ])
      .then(([data, users]) => {
        if (!active) return
        setApproval(data)
        setApprovers(users.filter(user => user.id !== data.orcamentistaId))
        setSelected(data.aprovadores.map(user => user.id))
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Erro ao carregar.')
        }
      })

    return () => {
      active = false
    }
  }, [id])

  const term = search.trim().toLocaleLowerCase('pt-BR')
  const filtered = approvers.filter(user =>
    `${user.nome} ${user.email} ${user.funcao}`
      .toLocaleLowerCase('pt-BR')
      .includes(term),
  )

  function toggle(userId: string) {
    setSelected(current =>
      current.includes(userId)
        ? current.filter(value => value !== userId)
        : [...current, userId],
    )
  }

  async function send() {
    if (!approval) return
    setSending(true)
    setError(null)

    try {
      await ApprovalService.send(approval.id, selected)
      navigate('/aguardando-aprovacao', { replace: true })
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao enviar.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="approvers-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-slate-50 p-6 shadow-xl"
      >
        <h2 id="approvers-title" className="text-xl font-bold">
          Enviar para Aprovação
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Todos os selecionados devem aprovar. Mínimo exigido:{' '}
          {approval?.quantidadeMinimaAprovadores ?? '...'}.
        </p>

        <input
          type="search"
          aria-label="Buscar aprovadores"
          autoFocus
          value={search}
          onChange={event => setSearch(event.target.value)}
          placeholder="Buscar por nome, e-mail ou função..."
          className="mt-5 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm"
        />

        {error && (
          <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>
        )}

        {!approval && !error && <p className="mt-4">Carregando...</p>}

        <div className="my-5 grid gap-3 sm:grid-cols-2">
          {filtered.map(user => (
            <label
              key={user.id}
              className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-4"
            >
              <input
                type="checkbox"
                checked={selected.includes(user.id)}
                disabled={sending}
                onChange={() => toggle(user.id)}
              />
              <span>
                <span className="block text-sm font-semibold">{user.nome}</span>
                <span className="block text-xs text-slate-500">{user.funcao}</span>
              </span>
            </label>
          ))}
        </div>

        <footer className="flex justify-end gap-3">
          {sending ? (
            <span className="px-4 py-2 text-sm">Enviando...</span>
          ) : (
            <Link
              to={`/nao-enviados/${id}`}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm"
            >
              Voltar
            </Link>
          )}

          <button
            type="button"
            onClick={send}
            disabled={
              !approval ||
              sending ||
              selected.length < approval.quantidadeMinimaAprovadores
            }
            className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            Enviar para {selected.length} aprovador(es)
          </button>
        </footer>
      </section>
    </div>
  )
}
