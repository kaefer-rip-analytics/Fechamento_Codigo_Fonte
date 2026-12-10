import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ApprovalService } from "@/services/ApprovalService";
import type { Approval } from "@/types/approval";
import { errorMessage, formatBRL, formatPrazo } from "@/lib/format";
import ApproverAvatar from "./ApproverAvatar";
import { ApprovalAttachmentsPanel } from "./ApprovalAttachmentsPanel";
import { toast } from "sonner";
import { Send, Save, Users, Paperclip, Search, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";

type Preparation = Pick<Approval, "comparativo" | "premissas" | "observacoes">;

interface BudgetEditDialogProps {
  approval: Approval | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved?: () => void;
}

const toPreparation = (a: Approval | null): Preparation => ({
  comparativo: a?.comparativo ?? "",
  premissas: a?.premissas ?? "",
  observacoes: a?.observacoes ?? "",
});

export default function BudgetEditDialog({ approval, open, onOpenChange, onSaved }: BudgetEditDialogProps) {
  const [form, setForm] = useState<Preparation>(() => toPreparation(approval));
  const [selected, setSelected] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [step, setStep] = useState<"edit" | "send">("edit");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(toPreparation(approval));
    setStep("edit");
    setSelected(approval?.aprovadores.map((a) => a.id) ?? []);
    setSearch("");
  }, [approval?.id, approval?.versaoId]);

  const { data: approverList = [] } = useQuery({
    queryKey: ["approvers", search],
    queryFn: () => ApprovalService.getApprovers(search),
    enabled: open && step === "send",
  });
  // O orçamentista não pode aprovar o próprio orçamento.
  const approvers = approverList.filter((a) => a.id !== approval?.orcamentistaId);

  if (!approval) return null;

  const editable = 
    ApprovalService.canManage(approval) &&
    approval.versaoStatus === "EM_PREPARACAO";
  const minimo = approval.quantidadeMinimaAprovadores;

  const set = (key: keyof Preparation, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const handleSave = async () => {
    setSaving(true);

    try {
      await ApprovalService.updatePreparation(approval.versaoId, {
        aprovadoresIds: selected,
        comparativo: form.comparativo,
        premissas: form.premissas,
        observacoes: form.observacoes,
      });

      toast.success("Preparação salva");
      onSaved?.();
    } catch (err) {
      toast.error(errorMessage(err, "Erro ao salvar"));
    } finally {
      setSaving(false);
    }
  };

  const toggleApprover = (id: string) => {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  };

  const handleSend = async () => {
    setSaving(true);

    try {
      await ApprovalService.updatePreparation(approval.versaoId, {
        aprovadoresIds: selected,
        comparativo: form.comparativo,
        premissas: form.premissas,
        observacoes: form.observacoes,
      });

      await ApprovalService.send(approval.id, selected);

      toast.success("Orçamento enviado para aprovação");
      onSaved?.();
      onOpenChange(false);
    } catch (err) {
      toast.error(errorMessage(err, "Erro ao enviar"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" data-testid="budget-edit-dialog">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <Paperclip className="w-5 h-5 text-blue-700" />
            </div>
            <div>
              <div className="text-xs font-mono text-blue-600 font-semibold">
                {approval.codigoProposta} · Rev. {approval.revisao} · Versão {approval.versaoNumero}
              </div>
              <DialogTitle className="font-display text-xl">
                {step === "edit" ? "Preparar orçamento" : "Enviar para aprovação"}
              </DialogTitle>
            </div>
          </div>
        </DialogHeader>

        {step === "edit" ? (
          <motion.div initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className="space-y-5 pt-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
              <div className="col-span-2 md:col-span-4">
                <div className="font-semibold text-slate-900">{approval.titulo}</div>
                <div className="text-xs text-slate-500">{approval.cliente} · {approval.filial}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-widest font-bold text-slate-400">Valor total</div>
                <div className="font-mono font-bold text-slate-900">{formatBRL(approval.valorTotal)}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-widest font-bold text-slate-400">Tipo</div>
                <div className="text-slate-700">{approval.tipoValor} · {approval.modalidade}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-widest font-bold text-slate-400">Prazo</div>
                <div className="text-slate-700">{formatPrazo(approval)}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-widest font-bold text-slate-400">Aprovadores</div>
                <div className="text-slate-700">mínimo {minimo}</div>
              </div>
              <p className="col-span-2 md:col-span-4 text-xs text-slate-500">
                Estes dados vêm do CRM. Aqui só é possível editar Comparativo, Premissas e Observações.
              </p>
            </div>

            {!editable && (
              <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                A edição exige uma versão em preparação e o Orçamentista responsável.
              </div>
            )}

            <div>
              <Label>Comparativo</Label>
              <Textarea data-testid="input-comparativo" rows={3} disabled={!editable} value={form.comparativo} onChange={(e) => set("comparativo", e.target.value)} />
            </div>
            <div>
              <Label>Premissas</Label>
              <Textarea data-testid="input-premissas" rows={3} disabled={!editable} value={form.premissas} onChange={(e) => set("premissas", e.target.value)} />
            </div>
            <div>
              <Label>Observações</Label>
              <Textarea data-testid="input-observacoes" rows={3} disabled={!editable} value={form.observacoes} onChange={(e) => set("observacoes", e.target.value)} />
            </div>

            <ApprovalAttachmentsPanel approvalId={approval.id} versaoId={approval.versaoId} canEdit={editable} />
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} className="pt-2 space-y-3">
            <p className="text-sm text-slate-600">
              Selecione pelo menos <strong>{minimo}</strong> aprovador(es). Todos devem aprovar para o orçamento ficar aprovado.
            </p>
            <div className="relative max-w-md">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por nome, e-mail ou função..." className="pl-9" data-testid="input-search-approver" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {approvers.map((a) => {
                const isSel = selected.includes(a.id);
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => toggleApprover(a.id)}
                    data-testid={`select-approver-${a.id}`}
                    className={`flex items-center gap-3 p-3 rounded-xl border text-left transition ${
                      isSel ? "border-blue-500 bg-blue-50 ring-2 ring-blue-100" : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <Checkbox checked={isSel} className="pointer-events-none" />
                    <ApproverAvatar nome={a.nome} />
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm text-slate-900 truncate">{a.nome}</div>
                      <div className="text-xs text-slate-500 truncate">{a.funcao} · {a.email}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}

        <DialogFooter className="pt-4 gap-2">
          {step === "edit" ? (
            <>
              <Button data-testid="btn-save-budget" variant="outline" onClick={handleSave} disabled={saving || !editable}>
                <Save className="w-4 h-4 mr-2" /> Salvar preparação
              </Button>
              <Button data-testid="btn-goto-send" onClick={() => setStep("send")} disabled={!editable}>
                <Users className="w-4 h-4 mr-2" /> Continuar para envio
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={() => setStep("edit")} data-testid="btn-back-edit">
                Voltar
              </Button>
              <Button data-testid="btn-send-approval" onClick={handleSend} disabled={saving || selected.length < minimo}>
                <Send className="w-4 h-4 mr-2" /> Enviar para {selected.length} aprovador{selected.length !== 1 ? "es" : ""}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
