import { History as HistoryIcon } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useHistory } from '../hooks/useHistory'

interface Props {
  entidade: string
  registroId: string
  titulo?: string
  onFechar: () => void
}

const dateTime = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short',
  timeStyle: 'short',
  timeZone: 'UTC',
})

function Valores({ titulo, valor }: { titulo: string; valor: string }) {
  return (
    <details className="mt-2 text-xs">
      <summary className="cursor-pointer font-semibold text-slate-600 hover:text-slate-900">{titulo}</summary>
      <pre className="mt-1 overflow-auto whitespace-pre-wrap rounded-lg bg-slate-50 p-2 font-mono text-[11px] text-slate-700">
        {valor}
      </pre>
    </details>
  )
}

export function HistoryPanel({
  entidade,
  registroId,
  titulo,
  onFechar,
}: Props) {
  const { historicos, carregando, erro } = useHistory(entidade, registroId)

  return (
    <Dialog open onOpenChange={(open) => !open && onFechar()}>
      <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto" data-testid="history-dialog">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100">
              <HistoryIcon className="h-5 w-5 text-slate-700" />
            </div>
            <div className="min-w-0">
              {titulo && <div className="truncate text-xs font-semibold text-blue-600">{titulo}</div>}
              <DialogTitle className="font-display text-xl">
                Histórico {!carregando && !erro && `(${historicos.length})`}
              </DialogTitle>
            </div>
          </div>
        </DialogHeader>

        {carregando && <p className="text-sm text-slate-500">Carregando...</p>}
        {erro && <p role="alert" className="text-sm text-rose-600">{erro}</p>}

        {!carregando && !erro && historicos.length === 0 && (
          <p className="text-sm text-slate-500">Nenhum evento registrado.</p>
        )}

        <div className="space-y-3">
          {historicos.map(h => (
            <article key={h.id} className="rounded-xl border border-slate-200 p-3">
              <div className="flex items-start justify-between gap-2">
                <span className="text-sm font-semibold text-slate-900">{h.acao}</span>
                <span className="font-mono text-[11px] text-slate-400">#{h.id}</span>
              </div>

              {h.motivo && <p className="mt-1 text-sm text-slate-700">Motivo: {h.motivo}</p>}

              <p className="mt-2 text-xs text-slate-500">
                {h.nomeResponsavel} · {dateTime.format(new Date(h.dataEvento))} (UTC)
              </p>

              {h.valoresAnteriores && <Valores titulo="Valores anteriores" valor={h.valoresAnteriores} />}
              {h.valoresNovos && <Valores titulo="Valores novos" valor={h.valoresNovos} />}
            </article>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}
