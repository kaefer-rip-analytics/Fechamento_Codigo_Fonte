import { useEffect, useState } from 'react'
import { ApprovalService } from '../services/ApprovalService'
import type { ApprovalHistory } from '../types/approval'

const dateTime = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short',
  timeStyle: 'short',
  timeZone: 'Europe/Berlin',
})

interface Props {
  approvalId: number
  refreshKey?: number
}

export function ApprovalHistoryPanel({ approvalId, refreshKey = 0 }: Props) {
  const [history, setHistory] = useState<ApprovalHistory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)
    setHistory([])

    ApprovalService.getHistory(approvalId)
      .then(data => {
        if (active) setHistory(data)
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Erro ao carregar histórico.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [approvalId, refreshKey])

  return (
    <section className="mt-5 border-t border-slate-200 pt-5">
      <h3 className="text-xs font-semibold uppercase text-slate-500">
        Histórico {!loading && !error && `(${history.length})`}
      </h3>

      {loading && <p className="mt-3 text-sm">Carregando...</p>}
      {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}

      {!loading && !error && (
        <div className="mt-3 space-y-3">
          {history.map(item => (
            <div key={item.id} className="rounded-xl border border-slate-200 p-3">
              <p className="text-sm">{item.descricao}</p>
              <p className="mt-2 text-xs text-slate-500">
                {item.responsavel} · {dateTime.format(new Date(item.dataEvento))}
                {' '} (Europe/Berlin)
              </p>
            </div>
          ))}

          {history.length === 0 && (
            <p className="text-sm text-slate-500">Nenhum evento registrado.</p>
          )}
        </div>
      )}
    </section>
  )
}
