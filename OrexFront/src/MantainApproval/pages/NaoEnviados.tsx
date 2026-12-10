import { useState } from "react";
import { formatBRL, formatDate, formatPrazo } from "@/lib/format";
import { useApprovals } from "@/hooks/useApprovals";
import StatusStepper from "@/components/StatusStepper";
import StatusBadge from "@/components/StatusBadge";
import BudgetEditDialog from "@/components/BudgetEditDialog";
import { motion } from "framer-motion";
import { FileEdit, Building2, Search, Calendar } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function NaoEnviados() {
  const { all, approvals: budgets, counts, reload } = useApprovals("NAO_ENVIADO");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const selected = all.find((a) => a.id === selectedId) ?? null;
  const [search, setSearch] = useState("");

  const filtered = budgets.filter((b) =>
    !search ||
    b.titulo.toLowerCase().includes(search.toLowerCase()) ||
    b.cliente.toLowerCase().includes(search.toLowerCase()) ||
    b.codigoProposta.toLowerCase().includes(search.toLowerCase())
  );


  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto" data-testid="nao-enviados-page">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <div className="flex items-center gap-2 text-slate-500 mb-2">
          <FileEdit className="w-4 h-4" />
          <span className="text-xs font-bold uppercase tracking-widest">Rascunhos</span>
        </div>
        <div className="flex items-end justify-between flex-wrap gap-3">
          <div>
            <h1 className="font-display text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">Orçamentos Não Enviados</h1>
            <p className="text-slate-500 mt-2 text-sm">Clique em um orçamento para editar e enviar para aprovação.</p>
          </div>
        </div>
      </motion.div>

      <StatusStepper currentStatus="NAO_ENVIADO" counts={counts} />

      <div className="flex items-center gap-3 mb-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por título, cliente ou código..." className="pl-9" data-testid="input-search" />
        </div>
        <div className="text-sm text-slate-500 font-mono">{filtered.length} item(s)</div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-slate-200 p-12 text-center bg-white">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
            <FileEdit className="w-6 h-6 text-slate-400" />
          </div>
          <div className="font-display font-bold text-slate-900">Nenhum rascunho encontrado</div>
          <div className="text-sm text-slate-500 mt-1">Todos os orçamentos foram enviados para aprovação.</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((b, i) => (
            <motion.button
              key={b.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              onClick={() => setSelectedId(b.id)}
              data-testid={`draft-card-${b.codigoProposta}`}
              className="group text-left bg-white rounded-2xl border border-slate-200 p-5 card-hover"
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <div className="text-[11px] font-mono font-bold text-blue-600">{b.codigoProposta}</div>
                  <div className="font-display font-bold text-slate-900 mt-1 leading-tight line-clamp-2">{b.titulo}</div>
                </div>
                <StatusBadge status="NAO_ENVIADO" size="sm" />
              </div>

              <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-3">
                <Building2 className="w-3.5 h-3.5" /> {b.cliente}
              </div>

              <p className="text-xs text-slate-500 line-clamp-2 mb-4">{b.escopo}</p>

              <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100">
                <div>
                  <div className="text-[10px] uppercase tracking-widest font-bold text-slate-400">Valor Total</div>
                  <div className="font-mono text-sm font-bold text-slate-900">{formatBRL(b.valorTotal)}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-widest font-bold text-slate-400">Prazo</div>
                  <div className="text-sm font-semibold text-slate-700 flex items-center gap-1"><Calendar className="w-3 h-3" />{formatPrazo(b)}</div>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-dashed border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-400">{formatDate(b.dataCriacao)}</span>
                <span className="text-xs font-semibold text-blue-600 group-hover:text-blue-700">Editar e enviar →</span>
              </div>
            </motion.button>
          ))}
        </div>
      )}

      <BudgetEditDialog approval={selected} open={!!selected} onOpenChange={(o) => !o && setSelectedId(null)} onSaved={reload} />
    </div>
  );
}
