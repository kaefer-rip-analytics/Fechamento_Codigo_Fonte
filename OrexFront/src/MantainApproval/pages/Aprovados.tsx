import { useState } from "react";
import { formatBRL, formatDate } from "@/lib/format";
import { useApprovals } from "@/hooks/useApprovals";
import ApproverAvatar from "@/components/ApproverAvatar";
import StatusStepper from "@/components/StatusStepper";
import BudgetDetailDialog from "@/components/BudgetDetailDialog";
import { motion } from "framer-motion";
import { CheckCircle2, Building2, Trophy } from "lucide-react";

export default function Aprovados() {
  const { all, approvals: budgets, counts, reload } = useApprovals("APROVADO");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const selected = all.find((a) => a.id === selectedId) ?? null;

  const totalAprovado = budgets.reduce((s, b) => s + (b.valorTotal || 0), 0);

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto" data-testid="aprovados-page">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <div className="flex items-center gap-2 text-emerald-600 mb-2">
          <Trophy className="w-4 h-4" />
          <span className="text-xs font-bold uppercase tracking-widest">Aprovados</span>
        </div>
        <div className="flex items-end justify-between flex-wrap gap-3">
          <div>
            <h1 className="font-display text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">Orçamentos Aprovados</h1>
            <p className="text-slate-500 mt-2 text-sm">Propostas com todas as assinaturas concluídas, prontas para execução.</p>
          </div>
          <div className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white rounded-xl px-5 py-3 shadow-lg shadow-emerald-500/20">
            <div className="text-[10px] uppercase tracking-widest text-emerald-100 font-bold">Total aprovado</div>
            <div className="font-mono font-bold text-lg">{formatBRL(totalAprovado)}</div>
          </div>
        </div>
      </motion.div>

      <StatusStepper currentStatus="APROVADO" counts={counts} />

      {budgets.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-slate-200 p-12 text-center bg-white">
          <CheckCircle2 className="w-8 h-8 text-slate-400 mx-auto mb-3" />
          <div className="font-display font-bold text-slate-900">Ainda não há orçamentos aprovados</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {budgets.map((b, i) => (
            <motion.button
              key={b.id}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => setSelectedId(b.id)}
              data-testid={`approved-card-${b.codigoProposta}`}
              className="relative text-left bg-white rounded-2xl border border-emerald-200 p-5 card-hover overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full -translate-y-16 translate-x-16" />
              <div className="absolute top-3 right-3 flex items-center gap-1 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                <CheckCircle2 className="w-3 h-3" /> Aprovado
              </div>

              <div className="text-xs font-mono font-bold text-emerald-600">{b.codigoProposta}</div>
              <div className="font-display font-bold text-slate-900 mt-1 pr-24">{b.titulo}</div>
              <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                <Building2 className="w-3.5 h-3.5" /> {b.cliente}
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-3">
                <div>
                  <div className="text-[10px] uppercase tracking-widest font-bold text-slate-400">Valor total</div>
                  <div className="font-mono font-bold text-slate-900">{formatBRL(b.valorTotal)}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-widest font-bold text-slate-400">Aprovado em</div>
                  <div className="text-sm font-semibold text-slate-700">{formatDate(b.dataEncerramento)}</div>
                </div>
              </div>

              <div className="mt-4 flex -space-x-2">
                {b.aprovadores?.map((a) => (
                  <ApproverAvatar key={a.id} nome={a.nome} className="w-8 h-8 text-xs ring-2 ring-white" />
                ))}
                <div className="ml-3 self-center text-xs text-slate-500">{b.aprovadores?.length} assinaturas</div>
              </div>
            </motion.button>
          ))}
        </div>
      )}

      <BudgetDetailDialog approval={selected} open={!!selected} onOpenChange={(o) => !o && setSelectedId(null)} onUpdated={reload} />
    </div>
  );
}
