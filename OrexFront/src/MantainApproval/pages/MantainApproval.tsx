import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApprovals } from '../hooks/useApprovals'
import type { ApprovalStatus } from '../types/approval'
import { ApprovalProgress } from '../components/ui/ApprovalProgress'
import { StatusBadge } from '../components/ui/StatusBadge'

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

const statusConfig = {
  NAO_ENVIADO: {
    path: '/nao-enviados',
    title: 'Orçamentos Não Enviados',
    label: 'Não Enviado',
    color: 'bg-slate-100 text-[#2c414a]',
  },
  AGUARDANDO_APROVACAO: {
    path: '/aguardando-aprovacao',
    title: 'Aguardando Aprovação',
    label: 'Aguardando Aprovação',
    color: 'bg-[#f5d700]/15 text-[#2c414a]',
  },
  APROVADO: {
    path: '/aprovados',
    title: 'Orçamentos Aprovados',
    label: 'Aprovado',
    color: 'bg-[#13a538]/10 text-[#13a538]',
  },
  REJEITADO: {
    path: '/nao-aprovados',
    title: 'Orçamentos Não Aprovados',
    label: 'Rejeitado',
    color: 'bg-[#e63719]/10 text-[#e63719]',
  },
}

interface Props {
  status?: ApprovalStatus
}

export function MantainApproval({ status = 'NAO_ENVIADO' }: Props) {
  const { approvals, loading, error, reload } = useApprovals(status)
  const [search, setSearch] = useState('')
  const waiting = status === 'AGUARDANDO_APROVACAO'
  const config = statusConfig[status]
  const basePath = config.path

  const term = search.trim().toLocaleLowerCase('pt-BR')
  const filtered = approvals.filter(item =>
    `${item.numero} ${item.codigoProposta} ${item.titulo} ${item.cliente}`
      .toLocaleLowerCase('pt-BR')
      .includes(term),
  )

  return (
    <>
      <header className="mb-6">
        <h1 className="text-3xl font-bold">{config.title}</h1>
        <p className="mt-2 text-sm text-slate-500">
          {status === 'NAO_ENVIADO'
            ? 'Selecione uma aprovação para preparar e enviar.'
            : 'Selecione uma aprovação para consultar os detalhes.'}
        </p>
      </header>

      <ApprovalProgress status={status} />

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <input
          type="search"
          aria-label="Buscar aprovações"
          placeholder="Buscar por título, cliente, proposta ou número..."
          value={search}
          onChange={event => setSearch(event.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm outline-none focus:border-indigo-400 sm:max-w-md"
        />
        {!loading && !error && (
          <span className="text-xs text-slate-500">
            {filtered.length} item(ns)
          </span>
        )}
      </div>

      {loading && <p className="text-slate-500">Carregando...</p>}

      {error && (
        <div role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">
          <p>{error}</p>
          <button type="button" onClick={reload} className="mt-2 underline">
            Tentar novamente
          </button>
        </div>
      )}

      {!loading && !error && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map(item => (
            <Link
              key={item.id}
              to={`${basePath}/${item.id}`}
              className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-indigo-300 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="text-xs font-semibold text-indigo-500">
                  Aprovação {item.numero}
                </span>
                <StatusBadge status={item.status} />
              </div>

              <h2 className="mt-3 font-bold">{item.titulo}</h2>
              <p className="mt-1 text-xs text-slate-500">{item.cliente}</p>
              <p className="mt-3 line-clamp-2 text-sm text-slate-500">
                {item.escopo}
              </p>
              {item.status === 'REJEITADO' && (
                <div className="mt-4 rounded-xl border border-[#e63719]/20 bg-[#e63719]/5 p-3">
                  <p className="text-xs font-semibold text-[#e63719]">
                    MOTIVO DA REJEIÇÃO
                  </p>
                  <p className="mt-2 text-sm italic text-slate-600">
                    {item.aprovadores.find(a => a.decisao === 'REJEITADO')?.comentario
                      || 'Não identificado'}
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    {item.aprovadores.find(a => a.decisao === 'REJEITADO')?.nome}
                  </p>
                </div>
              )}

              {waiting && (
                <div className="mt-4">
                  <p className="text-xs text-slate-500">
                    Aprovadores: {item.aprovadores.filter(a => a.decisao === 'APROVADO').length}
                    /{item.aprovadores.length}
                  </p>
                  <progress
                    aria-label="Progresso da aprovação"
                    value={item.aprovadores.filter(a => a.decisao === 'APROVADO').length}
                    max={item.aprovadores.length || 1}
                    className="mt-2 h-2 w-full accent-[#13a538]"
                  />
                </div>
              )}

              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
                <div>
                  <p className="text-xs text-slate-400">VALOR TOTAL</p>
                  <p className="mt-1 text-sm font-semibold">
                    {currency.format(item.valorTotal)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">PRAZO</p>
                  <p className="mt-1 text-sm font-semibold">
                    {item.prazo} {item.tipoDuracao === 'DIAS' ? 'dias' : 'meses'}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
                <span className="text-slate-400">
                  {item.codigoProposta} · Rev. {item.revisao}
                </span>
                <span className="text-indigo-600">
                  {status == 'NAO_ENVIADO' ? 'Preparar e enviar →' : 'Ver detalhes →' }
                </span>
              </div>
            </Link>
          ))}

          {filtered.length === 0 && (
            <p className="col-span-full text-sm text-slate-500">
              Nenhuma aprovação encontrada.
            </p>
          )}
        </div>
      )}
    </>
  )
}
