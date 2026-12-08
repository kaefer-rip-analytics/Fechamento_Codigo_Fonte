import { useApprovals } from '../../hooks/useApprovals'
import type { ApprovalStatus } from '../../types/approval'

export function ApprovalProgress({ status }: { status: ApprovalStatus }) {
  const { approvals, loading, error } = useApprovals()

  const count = (value: ApprovalStatus) =>
    approvals.filter(item => item.status === value).length

  const current = status === 'NAO_ENVIADO'
    ? 0
    : status === 'AGUARDANDO_APROVACAO'
      ? 1
      : 2

  const steps = [
    {
      title: 'Não Enviado',
      subtitle: 'Em preparação',
      count: count('NAO_ENVIADO'),
    },
    {
      title: 'Aguardando Aprovação',
      subtitle: 'Em análise',
      count: count('AGUARDANDO_APROVACAO'),
    },
    {
      title: 'Decisão Final',
      subtitle: 'Aprovado / Rejeitado',
      count: count('APROVADO') + count('REJEITADO'),
    },
  ]

  return (
    <section className="mb-6 rounded-2xl bg-slate-900 p-6 text-white shadow-lg">
      <p className="text-xs tracking-widest text-slate-400">
        FLUXO DO PROCESSO
      </p>
      <h2 className="mt-2 text-lg font-bold">
        Andamento da Aprovação OREX
      </h2>

      {loading ? (
        <p className="mt-4 text-sm text-slate-400">Carregando...</p>
      ) : error ? (
        <p role="alert" className="mt-4 text-sm text-red-300">{error}</p>
      ) : (
        <ol className="mt-6 grid gap-5 sm:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title} className="text-center">
              <div
                className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full font-bold ${
                  index < current
                    ? 'bg-[#13a538]'
                    : index === current
                      ? status === 'REJEITADO'
                        ? 'bg-[#e63719]'
                        : 'bg-indigo-500'
                      : 'bg-slate-800 text-slate-400'
                }`}
              >
                {step.count}
              </div>
              <p className="mt-3 text-sm font-semibold">{step.title}</p>
              <p className="mt-1 text-xs text-slate-400">{step.subtitle}</p>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
