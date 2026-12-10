import { useState } from "react";
import { formatBRL, formatDate, formatPrazo } from "@/lib/format";
import { useApprovals } from "@/hooks/useApprovals";
import ApproverAvatar from "@/components/ApproverAvatar";
import StatusStepper from "@/components/StatusStepper";
import StatusBadge from "@/components/StatusBadge";
import BudgetDetailDialog from "@/components/BudgetDetailDialog";
import { motion } from "framer-motion";
import { Send, Building2, CheckCircle2, Clock, XCircle } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function Enviados() {
  const { all, approvals: budgets, counts, reload } = useApprovals("AGUARDANDO_APROVACAO");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const selected = all.find((a) => a.id === selectedId) ?? null;
  const [search, setSearch] = useState("");

  const filtered = budgets.filter((b) => !search || b.titulo.toLowerCase().includes(search.toLowerCase()) || b.cliente.toLowerCase().includes(search.toLowerCase()));


  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto" data-testid="enviados-page">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <div className="flex items-center gap-2 text-amber-600 mb-2">
          <Send className="w-4 h-4" />
          <span className="text-xs font-bold uppercase tracking-widest">Em análise</span>
        </div>
        <h1 className="font-display text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">Aguardando Aprovação</h1>
        <p className="text-slate-500 mt-2 text-sm">Orçamentos enviados que aguardam decisão dos aprovadores designados.</p>
      </motion.div>

      <StatusStepper currentStatus="AGUARDANDO_APROVACAO" counts={counts} />

      <div className="max-w-md mb-4">
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar..." data-testid="input-search" />
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-slate-200 p-12 text-center bg-white">
          <Send className="w-8 h-8 text-slate-400 mx-auto mb-3" />
          <div className="font-display font-bold text-slate-900">Sem orçamentos em análise</div>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((b, i) => {
            const total = b.aprovadores?.length || 0;
            const approved = b.aprovadores?.filter((a) => a.decisao === "APROVADO").length || 0;
            const pending = b.aprovadores?.filter((a) => a.decisao === "PENDENTE").length || 0;
            const progress = total ? (approved / total) * 100 : 0;

            return (
              <motion.button
                key={b.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => setSelectedId(b.id)}
                data-testid={`pending-card-${b.codigoProposta}`}
                className="w-full text-left bg-white rounded-2xl border border-slate-200 p-5 card-hover"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  <div className="md:col-span-5">
                    <div className="text-xs font-mono font-bold text-blue-600">{b.codigoProposta}</div>
                    <div className="font-display font-bold text-slate-900 mt-1">{b.titulo}</div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                      <Building2 className="w-3.5 h-3.5" /> {b.cliente}
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                      <StatusBadge status="AGUARDANDO_APROVACAO" size="sm" />
                      <span className="text-[11px] text-slate-400">Enviado em {formatDate(b.dataEnvio)}</span>
                    </div>
                  </div>

                  <div className="md:col-span-4">
                    <div className="text-[10px] uppercase tracking-widest font-bold text-slate-400 mb-2">Aprovadores ({approved}/{total})</div>
                    <div className="flex -space-x-2 mb-2">
                      {b.aprovadores?.map((a) => (
                        <div key={a.id} className="relative">
                          <ApproverAvatar nome={a.nome} title={`${a.nome} - ${a.decisao}`} className="w-9 h-9 text-xs ring-2 ring-white shadow" />
                          <span className={`absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full flex items-center justify-center ring-2 ring-white ${
                            a.decisao === "APROVADO" ? "bg-emerald-500" : a.decisao === "REJEITADO" ? "bg-rose-500" : "bg-amber-500"
                          }`}>
                            {a.decisao === "APROVADO" && <CheckCircle2 className="w-2.5 h-2.5 text-white" strokeWidth={3} />}
                            {a.decisao === "REJEITADO" && <XCircle className="w-2.5 h-2.5 text-white" strokeWidth={3} />}
                            {a.decisao === "PENDENTE" && <Clock className="w-2.5 h-2.5 text-white" strokeWidth={3} />}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 0.8 }} className="h-full bg-gradient-to-r from-blue-500 to-emerald-500" />
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1.5">
                      {pending > 0 ? <span className="font-semibold text-amber-700">{pending} pendente{pending > 1 ? "s" : ""}</span> : "Todos aprovaram"}
                    </div>
                  </div>

                  <div className="md:col-span-3 md:text-right">
                    <div className="text-[10px] uppercase tracking-widest font-bold text-slate-400">Valor</div>
                    <div className="font-mono text-lg font-bold text-slate-900">{formatBRL(b.valorTotal)}</div>
                    <div className="text-xs text-slate-500 mt-1">Prazo: {formatPrazo(b)}</div>
                    <div className="text-xs font-semibold text-blue-600 mt-2">Ver detalhes →</div>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      )}

      <BudgetDetailDialog approval={selected} open={!!selected} onOpenChange={(o) => !o && setSelectedId(null)} onUpdated={reload} allowAction />
    </div>
  );
}
