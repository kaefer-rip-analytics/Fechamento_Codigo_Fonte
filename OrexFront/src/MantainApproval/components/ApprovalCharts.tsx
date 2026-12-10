import {
  BarChart, Bar, CartesianGrid, Cell,
  PieChart, Pie, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { TrendingUp } from "lucide-react";
import type { Approval, ApprovalStatus } from "../types/approval";
import { formatBRL } from "../lib/format";

const statuses: {
  status: ApprovalStatus;
  nome: string;
  cor: string;
}[] = [
  { status: "NAO_ENVIADO", nome: "Não Enviado", cor: "#64748b" },
  { status: "AGUARDANDO_APROVACAO", nome: "Aguardando", cor: "#f59e0b" },
  { status: "APROVADO", nome: "Aprovado", cor: "#10b981" },
  { status: "REJEITADO", nome: "Rejeitado", cor: "#ef4444" },
];

export function ApprovalCharts({ approvals }: { approvals: Approval[] }) {
  const data = statuses.map((item) => {
    const filtered = approvals.filter((a) => a.status === item.status);

    return {
      ...item,
      quantidade: filtered.length,
      valorMil: filtered.reduce((total, a) => total + a.valorTotal, 0) / 1000,
    };
  });

  const pieData = [data[1], data[2], data[0], data[3]];
  const total = approvals.reduce((sum, item) => sum + item.valorTotal, 0);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
      <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-2">
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
          Distribuição
        </p>

        <h2 className="mt-1 font-display text-lg font-bold text-slate-900">
          Por Status
        </h2>

        <div className="mt-4 h-56">
          {approvals.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-slate-500">
              Sem dados.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="quantidade"
                  nameKey="nome"
                  innerRadius={55}
                  outerRadius={92}
                  paddingAngle={2}
                  stroke="#ffffff"
                  strokeWidth={3}
                >
                  {pieData.map((item) => (
                    <Cell key={item.status} fill={item.cor} />
                  ))}
                </Pie>

                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #e2e8f0",
                    fontSize: 12,
                  }}
                  formatter={(value) => [Number(value), "Orçamentos"]}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="mt-2 flex flex-wrap justify-center gap-x-3 gap-y-2">
          {pieData.map((item) => (
            <div
              key={item.status}
              className="flex items-center gap-1 text-[11px]"
              style={{ color: item.cor }}
            >
              <span
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: item.cor }}
              />
              {item.nome}
            </div>
          ))}
        </div>
      </section>

      <section
        className="min-w-0 rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-800 p-6 text-white lg:col-span-3"
        style={{
          backgroundImage:
            "radial-gradient(circle, #ffffff08 1px, transparent 1px), linear-gradient(135deg, #0f172a, #1e293b)",
          backgroundSize: "18px 18px, 100% 100%",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-blue-300/70">
              Valor por status
            </p>

            <h2 className="mt-1 font-display text-lg font-bold">
              Volume Financeiro (mil R$)
            </h2>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5">
            <TrendingUp className="h-4 w-4 text-emerald-400" />
            <span className="font-mono text-xs font-bold">
              {formatBRL(total)}
            </span>
          </div>
        </div>

        <div className="mt-4 h-64">
          {approvals.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-slate-400">
              Sem dados.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                margin={{ top: 4, right: 4, bottom: 0, left: 0 }}
                barCategoryGap="20%"
              >
                <CartesianGrid
                  strokeDasharray="3 4"
                  stroke="#334155"
                />

                <XAxis
                  dataKey="nome"
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  interval={0}
                  dy={8}
                />

                <YAxis
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={58}
                  tickFormatter={(value: number) =>
                    value.toLocaleString("pt-BR")
                  }
                />

                <Tooltip
                  cursor={{ fill: "#ffffff0d" }}
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    border: "1px solid #334155",
                    borderRadius: 10,
                    fontSize: 13,
                  }}
                  labelStyle={{ color: "#ffffff" }}
                  itemStyle={{ color: "#3b82f6" }}
                  formatter={(value) => [
                    formatBRL(Number(value) * 1000),
                    "Valor",
                  ]}
                />

                <Bar
                  dataKey="valorMil"
                  fill="#3b82f6"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={120}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>
    </div>
  );
}
