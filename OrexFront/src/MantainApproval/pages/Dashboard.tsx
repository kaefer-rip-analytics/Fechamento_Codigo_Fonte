import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { LayoutDashboard, FileEdit, Send, CheckCircle2, XCircle, Building2, Clock, TrendingUp, type LucideIcon } from "lucide-react";
import { formatBRL, formatDate, emptyCounts, type ApprovalCounts } from "@/lib/format";
import { useApprovals } from "@/hooks/useApprovals";
import type { Approval, ApprovalStatus } from "@/types/approval";
import StatusStepper from "@/components/StatusStepper";
import StatusBadge from "@/components/StatusBadge";
import BudgetDetailDialog from "@/components/BudgetDetailDialog";
import { ApprovalCharts } from "@/components/ApprovalCharts";

interface Card {
  status: ApprovalStatus;
  label: string;
  icon: LucideIcon;
  route: string;
  cls: string;
}

const CARDS: Card[] = [
  { status: "NAO_ENVIADO", label: "Não Enviados", icon: FileEdit, route: "/nao-enviados", cls: "text-slate-600 bg-slate-100" },
  { status: "AGUARDANDO_APROVACAO", label: "Aguardando", icon: Send, route: "/enviados", cls: "text-amber-700 bg-amber-50" },
  { status: "APROVADO", label: "Aprovados", icon: CheckCircle2, route: "/aprovados", cls: "text-emerald-700 bg-emerald-50" },
  { status: "REJEITADO", label: "Rejeitados", icon: XCircle, route: "/nao-aprovados", cls: "text-rose-700 bg-rose-50" },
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
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <div className="flex items-center gap-2 text-blue-600 mb-2">
          <LayoutDashboard className="w-4 h-4" />
          <span className="text-xs font-bold uppercase tracking-widest">Visão geral</span>
        </div>
        <h1 className="font-display text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">Dashboard</h1>
        <p className="text-slate-500 mt-2 text-sm">Resumo dos orçamentos em cada etapa da aprovação OREX.</p>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-8">
        {CARDS.map((c, i) => {
          const Icon = c.icon;
          return (
            <motion.div key={c.status} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Link
                to={c.route}
                data-testid={`kpi-${c.status}`}
                className="block bg-white rounded-2xl border border-slate-200 p-5 card-hover"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase tracking-widest font-bold text-slate-400">{c.label}</span>
                  <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${c.cls}`}>
                    <Icon className="w-4 h-4" />
                  </span>
                </div>
                <div className="font-display text-3xl font-extrabold text-slate-900 mt-2">{counts[c.status]}</div>
                <div className="font-mono text-xs text-slate-500 mt-1">{formatBRL(totals[c.status])}</div>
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
