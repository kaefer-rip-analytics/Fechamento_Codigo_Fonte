import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { LayoutDashboard, FileEdit, Send, CheckCircle2, XCircle, Building2, Clock, TrendingUp, type LucideIcon } from "lucide-react";
import { formatBRL, formatDate, emptyCounts, type ApprovalCounts } from "@/lib/format";
import { useApprovals } from "@/hooks/useApprovals";
import type { Approval, ApprovalStatus } from "@/types/approval";
import StatusBadge from "@/components/StatusBadge";
import BudgetDetailDialog from "@/components/BudgetDetailDialog";
import { ApprovalCharts } from "@/components/ApprovalCharts";

interface Card {
  status: ApprovalStatus;
  label: string;
  icon: LucideIcon;
  route: string;
  cor: string;
}

const CARDS: Card[] = [
  { status: "NAO_ENVIADO", label: "Não Enviados", icon: FileEdit, route: "/nao-enviados", cor: "#64748b" },
  { status: "AGUARDANDO_APROVACAO", label: "Aguardando", icon: Send, route: "/enviados", cor: "#f59e0b" },
  { status: "APROVADO", label: "Aprovados", icon: CheckCircle2, route: "/aprovados", cor: "#10b981" },
  { status: "REJEITADO", label: "Rejeitados", icon: XCircle, route: "/nao-aprovados", cor: "#ef4444" },
];

const lastActivity = (b: Approval) => b.dataEncerramento ?? b.dataEnvio ?? b.dataCriacao;

export default function Dashboard() {
  const { all, approvals: budgets, counts, reload } = useApprovals();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const selected = all.find((a) => a.id === selectedId) ?? null;

  const { totals, approvalRate, awaiting, recent } = useMemo(() => {
    const totals: ApprovalCounts = emptyCounts();
    for (const b of budgets) totals[b.status] += b.valorTotal;
    const decided = counts.APROVADO + counts.REJEITADO;
    const approvalRate = decided ? Math.round((counts.APROVADO / decided) * 100) : null;
    const awaiting = budgets
      .filter((b) => b.status === "AGUARDANDO_APROVACAO")
      .sort((a, b) => (a.dataEnvio ?? "").localeCompare(b.dataEnvio ?? ""));
    const recent = [...budgets].sort((a, b) => lastActivity(b).localeCompare(lastActivity(a))).slice(0, 5);
    return { totals, approvalRate, awaiting, recent };
  }, [budgets, counts]);


  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto" data-testid="dashboard-page">
      <div className="mb-2 flex items-center gap-2 text-blue-600">
        <LayoutDashboard className="h-4 w-4" />
        <span className="text-xs font-bold uppercase tracking-widest">
          Visão operacional
        </span>
      </div>

      <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900 md:text-4xl">
        Dashboard OREX
      </h1>

      <p className="mt-2 text-sm text-slate-500 md:text-base">
        Acompanhe em tempo real todos os orçamentos e seu estágio no fluxo de aprovação.
      </p>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CARDS.map((c, i) => {
          const Icon = c.icon;
          const quantidade = counts[c.status];

          return (
            <motion.div
              key={c.status}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Link
                to={c.route}
                data-testid={`kpi-${c.status}`}
                className="relative block h-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 transition duration-200 hover:-translate-y-1 hover:shadow-lg"
              >
                <div
                  aria-hidden="true"
                  className="absolute -right-8 -top-8 h-28 w-28 rounded-full opacity-10"
                  style={{ backgroundColor: c.cor }}
                />

                <div className="relative">
                  <span
                    className="flex h-11 w-11 items-center justify-center rounded-xl text-white shadow-md"
                    style={{ backgroundColor: c.cor }}
                  >
                    <Icon className="h-5 w-5" />
                  </span>

                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="font-display text-4xl font-extrabold tracking-tight text-slate-900">
                      {quantidade}
                    </span>

                    <span className="text-xs text-slate-400">
                      {quantidade === 1 ? "orçamento" : "orçamentos"}
                    </span>
                  </div>

                  <p
                    className="mt-1 text-sm font-medium"
                    style={{ color: c.cor }}
                  >
                    {c.label}
                  </p>

                  <div className="mt-3 border-t border-slate-100 pt-3 font-mono text-xs text-slate-500">
                    {formatBRL(totals[c.status])}
                  </div>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>

      <div className="mb-8">
        <ApprovalCharts approvals={budgets} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5" data-testid="dashboard-awaiting">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-slate-900">Aguardando decisão</h2>
            <Link to="/enviados" className="text-xs font-semibold text-blue-600">Ver todos →</Link>
          </div>
          {awaiting.length === 0 ? (
            <div className="text-sm text-slate-500 py-8 text-center">Nenhum orçamento em análise.</div>
          ) : (
            <div className="divide-y divide-slate-100">
              {awaiting.map((b) => {
                const total = b.aprovadores.length;
                const approved = b.aprovadores.filter((a) => a.decisao === "APROVADO").length;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedId(b.id)}
                    data-testid={`dashboard-pending-${b.codigoProposta}`}
                    className="w-full text-left py-3 flex items-center gap-4 hover:bg-slate-50 rounded-lg px-2"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-mono font-bold text-blue-600">{b.codigoProposta}</div>
                      <div className="font-semibold text-slate-900 truncate">{b.titulo}</div>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                        <Building2 className="w-3.5 h-3.5" /> {b.cliente}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-mono text-sm font-bold text-slate-900">{formatBRL(b.valorTotal)}</div>
                      <div className="flex items-center justify-end gap-1 text-[11px] text-amber-700 mt-0.5">
                        <Clock className="w-3 h-3" /> {approved}/{total} aprovações
                      </div>
                      <div className="text-[11px] text-slate-400">Enviado em {formatDate(b.dataEnvio)}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        <div className="space-y-6">
          <section className="bg-white rounded-2xl border border-slate-200 p-5" data-testid="dashboard-approval-rate">
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest font-bold text-slate-400">
              <TrendingUp className="w-3.5 h-3.5" /> Taxa de aprovação
            </div>
            <div className="font-display text-3xl font-extrabold text-slate-900 mt-2">
              {approvalRate === null ? "—" : `${approvalRate}%`}
            </div>
            <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden mt-3">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${approvalRate ?? 0}%` }}
                transition={{ duration: 0.8 }}
                className="h-full bg-gradient-to-r from-blue-500 to-emerald-500"
              />
            </div>
            <div className="text-xs text-slate-500 mt-2">
              {counts.APROVADO} aprovado(s) de {counts.APROVADO + counts.REJEITADO} decidido(s)
            </div>
          </section>

          <section className="bg-white rounded-2xl border border-slate-200 p-5" data-testid="dashboard-recent">
            <h2 className="font-display font-bold text-slate-900 mb-3">Atividade recente</h2>
            {recent.length === 0 ? (
              <div className="text-sm text-slate-500">Sem movimentações.</div>
            ) : (
              <ul className="space-y-3">
                {recent.map((b) => (
                  <li key={b.id}>
                    <button type="button" onClick={() => setSelectedId(b.id)} className="w-full text-left">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-mono font-bold text-blue-600">{b.codigoProposta}</span>
                        <StatusBadge status={b.status} size="sm" />
                      </div>
                      <div className="text-sm text-slate-700 truncate">{b.titulo}</div>
                      <div className="text-[11px] text-slate-400">{formatDate(lastActivity(b))}</div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <BudgetDetailDialog approval={selected} open={!!selected} onOpenChange={(o) => !o && setSelectedId(null)} onUpdated={reload} allowAction />
    </div>
  );
}
