import { Link } from 'react-router-dom'
import { useApprovals } from '../hooks/useApprovals'
import type { ApprovalStatus } from '../types/approval'
import { ApprovalCharts } from '../components/ApprovalCharts'

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

const cards: {
  status: ApprovalStatus
  label: string
  path: string
  color: string
}[] = [
  { status: 'NAO_ENVIADO', label: 'Não Enviados', path: '/nao-enviados', color: '#2c414a' },
  { status: 'AGUARDANDO_APROVACAO', label: 'Aguardando Aprovação', path: '/aguardando-aprovacao', color: '#f5d700' },
  { status: 'APROVADO', label: 'Aprovados', path: '/aprovados', color: '#13a538' },
  { status: 'REJEITADO', label: 'Não Aprovados', path: '/nao-aprovados', color: '#e63719' },
]

export function Dashboard() {
  const { approvals, loading, error, reload } = useApprovals()

  const recent = [...approvals]
    .sort((a, b) =>
      b.dataCriacao.localeCompare(a.dataCriacao) || b.id - a.id,
    )
    .slice(0, 5)

  return (
    <>
      <header className="mb-6">
        <h1 className="text-3xl font-bold">Dashboard OREX</h1>
        <p className="mt-2 text-sm text-slate-500">
          Acompanhe os orçamentos e o andamento das aprovações.
        </p>
      </header>

      {loading && <p>Carregando...</p>}
      {error && (
        <div role="alert" className="text-red-600">
          <p>{error}</p>
          <button type="button" onClick={reload} className="mt-2 underline">
            Tentar novamente
          </button>
        </div>
      )}

      {!loading && !error && (
        <>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(card => {
            const items = approvals.filter(a => a.status === card.status)
            const total = items.reduce((sum, a) => sum + a.valorTotal, 0)

            return (
            <Link
                key={card.status}
                to={card.path}
                style={{ borderTopColor: card.color }}
                className="rounded-2xl border border-slate-200 border-t-4 bg-white p-5 hover:shadow-md"
            >
                <p className="text-3xl font-bold">{items.length}</p>
                <p className="mt-2 text-sm text-slate-600">{card.label}</p>
                <p className="mt-4 border-t border-slate-100 pt-3 text-sm font-semibold">
                {currency.format(total)}
                </p>
            </Link>
            )
        })}
        </div>

        <ApprovalCharts approvals={approvals} />

        <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <h2 className="border-b border-slate-100 p-5 font-bold">
              Últimos orçamentos
            </h2>

            {recent.map(item => {
              const card = cards.find(c => c.status === item.status)!

              return (
                <Link
                  key={item.id}
                  to={`${card.path}/${item.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5 last:border-0 hover:bg-slate-50"
                >
                  <div>
                    <p className="text-xs text-slate-500">
                      Aprovação {item.numero} · {card.label}
                    </p>
                    <p className="mt-1 text-sm font-semibold">{item.titulo}</p>
                    <p className="mt-1 text-xs text-slate-500">{item.cliente}</p>
                  </div>
                  <span className="text-sm font-semibold">
                    {currency.format(item.valorTotal)}
                  </span>
                </Link>
              )
            })}

            {recent.length === 0 && (
              <p className="p-5 text-sm text-slate-500">
                Nenhum orçamento encontrado.
              </p>
            )}
          </section>
        </>
      )}
    </>
  )
}
