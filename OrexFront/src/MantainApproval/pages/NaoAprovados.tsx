import { useState } from "react";
import { formatBRL, formatDate, formatPrazo, rejectionOf } from "@/lib/format";
import { useApprovals } from "@/hooks/useApprovals";
import ApproverAvatar from "@/components/ApproverAvatar";
import StatusStepper from "@/components/StatusStepper";
import BudgetDetailDialog from "@/components/BudgetDetailDialog";
import { motion } from "framer-motion";
import { XCircle, Building2, AlertTriangle } from "lucide-react";

export default function NaoAprovados() {
  const { all, approvals: budgets, counts, reload } = useApprovals("REJEITADO");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const selected = all.find((a) => a.id === selectedId) ?? null;

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto" data-testid="nao-aprovados-page">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <div className="flex items-center gap-2 text-rose-600 mb-2">
          <AlertTriangle className="w-4 h-4" />
          <span className="text-xs font-bold uppercase tracking-widest">Rejeitados</span>
        </div>
        <h1 className="font-display text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">Orçamentos Não Aprovados</h1>
        <p className="text-slate-500 mt-2 text-sm">Propostas rejeitadas com o motivo da recusa registrado para revisão.</p>
      </motion.div>

      <StatusStepper currentStatus="REJEITADO" counts={counts} />

      {budgets.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-slate-200 p-12 text-center bg-white">
          <XCircle className="w-8 h-8 text-slate-400 mx-auto mb-3" />
          <div className="font-display font-bold text-slate-900">Nenhum orçamento rejeitado</div>
          <div className="text-sm text-slate-500 mt-1">Ótimo! Todas as propostas estão em andamento ou aprovadas.</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {budgets.map((b, i) => {
            const rejBy = rejectionOf(b);
            return (
              <motion.button
                key={b.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => setSelectedId(b.id)}
                data-testid={`rejected-card-${b.codigoProposta}`}
                className="text-left bg-white rounded-2xl border border-rose-200 p-5 card-hover"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-mono font-bold text-rose-600">{b.codigoProposta}</div>
                    <div className="font-display font-bold text-slate-900 mt-1">{b.titulo}</div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                      <Building2 className="w-3.5 h-3.5" /> {b.cliente}
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-full px-2.5 py-1">
                    <XCircle className="w-3.5 h-3.5" /> Rejeitado
                  </span>
                </div>

                <div className="mt-4 p-3 rounded-xl bg-rose-50/60 border border-rose-100">
                  <div className="text-[10px] uppercase tracking-widest font-bold text-rose-700 mb-1">Motivo da rejeição</div>
                  <p className="text-sm text-slate-800 italic">"{rejBy?.comentario || 'Não especificado'}"</p>
                  {rejBy && (
                    <div className="mt-2 flex items-center gap-2">
                      <ApproverAvatar nome={rejBy.nome} className="w-6 h-6 text-[10px]" />
                      <span className="text-xs text-slate-600 font-medium">{rejBy.nome} · {rejBy.funcao}</span>
                    </div>
                  )}
                </div>

                <div className="mt-4 grid grid-cols-3 gap-3 pt-3 border-t border-slate-100">
                  <div>
                    <div className="text-[10px] uppercase tracking-widest font-bold text-slate-400">Valor</div>
                    <div className="font-mono text-sm font-bold text-slate-900">{formatBRL(b.valorTotal)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-widest font-bold text-slate-400">Prazo</div>
                    <div className="text-sm font-semibold text-slate-700">{formatPrazo(b)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-widest font-bold text-slate-400">Rejeitado em</div>
                    <div className="text-sm font-semibold text-slate-700">{formatDate(b.dataEncerramento)}</div>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      )}

      <BudgetDetailDialog approval={selected} open={!!selected} onOpenChange={(o) => !o && setSelectedId(null)} onUpdated={reload} />
    </div>
  );
}
