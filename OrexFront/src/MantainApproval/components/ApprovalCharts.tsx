import {
  BarChart, Bar, CartesianGrid, Cell, Legend,
  PieChart, Pie, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import type { Approval, ApprovalStatus } from '../types/approval'

const statuses: {
  status: ApprovalStatus
  nome: string
  cor: string
}[] = [
  { status: 'NAO_ENVIADO', nome: 'Não Enviado', cor: '#2c414a' },
  { status: 'AGUARDANDO_APROVACAO', nome: 'Aguardando', cor: '#f5d700' },
  { status: 'APROVADO', nome: 'Aprovado', cor: '#13a538' },
  { status: 'REJEITADO', nome: 'Rejeitado', cor: '#e63719' },
]

export function ApprovalCharts({ approvals }: { approvals: Approval[] }) {
  const data = statuses.map(item => {
    const filtered = approvals.filter(a => a.status === item.status)

    return {
      ...item,
      quantidade: filtered.length,
      valorMil: filtered.reduce((total, a) => total + a.valorTotal, 0) / 1000,
    }
  })

  return (
    <div className="mt-6 grid gap-4 lg:grid-cols-5">
      <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-2">
        <h2 className="font-bold">Distribuição por status</h2>

        <div className="mt-4 h-64">
          {approvals.length === 0 ? (
            <p className="text-sm text-slate-500">Sem dados.</p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="quantidade"
                  nameKey="nome"
                  innerRadius={55}
                  outerRadius={85}
                >
                  {data.map(item => (
                    <Cell key={item.status} fill={item.cor} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      <section className="min-w-0 rounded-2xl bg-slate-900 p-5 text-white lg:col-span-3">
        <h2 className="font-bold">Volume financeiro (mil R$)</h2>

        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="nome" stroke="#94a3b8" tick={{ fontSize: 11 }} />
              <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{ color: '#0f172a', borderRadius: 12 }}
                formatter={value => [
                  Number(value).toLocaleString('pt-BR', {
                    maximumFractionDigits: 2,
                  }),
                  'Mil R$',
                ]}
              />
              <Bar dataKey="valorMil" radius={[5, 5, 0, 0]}>
                {data.map(item => (
                  <Cell key={item.status} fill={item.cor} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  )
}
