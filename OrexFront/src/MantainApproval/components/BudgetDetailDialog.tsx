import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ApprovalService } from "@/services/ApprovalService";
import type { Approval } from "@/types/approval";
import { errorMessage, formatBRL, formatDate, formatPrazo, rejectionOf } from "@/lib/format";
import StatusBadge from "./StatusBadge";
import ApproverAvatar from "./ApproverAvatar";
import { ApprovalDecisionPanel } from "./ApprovalDecisionPanel";
import { ApprovalAttachmentsPanel } from "./ApprovalAttachmentsPanel";
import { ApprovalVersionsPanel } from "./ApprovalVersionsPanel";
import { ApprovalHistoryPanel } from "./ApprovalHistoryPanel";
import { CheckCircle2, XCircle, Clock, Building2, Calendar, Users, Ban, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

interface BudgetDetailDialogProps {
  approval: Approval | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdated?: () => void;
  allowAction?: boolean;
}

function Field({ label, value }: { label: string; value?: string }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-widest font-bold text-slate-400 mb-1">{label}</div>
      <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{value || "—"}</p>
    </div>
  );
}

export default function BudgetDetailDialog({ approval, open, onOpenChange, onUpdated, allowAction = false }: BudgetDetailDialogProps) {
  const [refreshKey, setRefreshKey] = useState(0);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [busy, setBusy] = useState(false);
  const mockMode = import.meta.env.VITE_USE_APPROVAL_MOCKS === "true";

  if (!approval) return null;

  const rejection = rejectionOf(approval);
  const awaiting = approval.status === "AGUARDANDO_APROVACAO";
  const canCancel = allowAction && ApprovalService.canManage(approval) && awaiting && approval.versaoStatus === "ENVIADA";
  const canRetake = allowAction && mockMode && (approval.versaoStatus === "CANCELADA" || approval.versaoStatus === "REJEITADA");

  const changed = () => {
    setRefreshKey((k) => k + 1);
    onUpdated?.();
  };

  const handleCancel = async () => {
    setBusy(true);
    try {
      await ApprovalService.cancel(approval.id, cancelReason);
      toast.success("Envio cancelado");
      setCancelOpen(false);
      setCancelReason("");
      changed();
    } catch (err) {
      toast.error(errorMessage(err, "Não foi possível cancelar o envio."));
    } finally {
      setBusy(false);
    }
  };

  const handleRetake = async () => {
    setBusy(true);
    try {
      await ApprovalService.prepareNewVersion(approval.id);
      toast.success("Nova versão em preparação");
      changed();
    } catch (err) {
      toast.error(errorMessage(err, "Não foi possível preparar a nova versão."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto" data-testid="budget-detail-dialog">
        <DialogHeader>
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-xs font-mono text-blue-600 font-semibold">
                {approval.codigoProposta} · Rev. {approval.revisao} · Versão {approval.versaoNumero}
              </div>
              <DialogTitle className="font-display text-xl mt-1">{approval.titulo}</DialogTitle>
              <div className="flex items-center gap-2 text-sm text-slate-500 mt-2">
                <Building2 className="w-4 h-4" /> {approval.cliente} · {approval.filial}
              </div>
            </div>
            <StatusBadge status={approval.status} />
          </div>
        </DialogHeader>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 py-4 border-y border-slate-200">
          <div>
            <div className="text-[10px] uppercase tracking-widest font-bold text-slate-400">Valor total</div>
            <div className="font-display text-lg font-bold text-slate-900 mt-0.5 font-mono">{formatBRL(approval.valorTotal)}</div>
            <div className="text-[11px] text-slate-500">{approval.tipoValor}</div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-widest font-bold text-slate-400">Receita líquida</div>
            <div className="font-mono text-sm font-semibold text-slate-700 mt-0.5">{formatBRL(approval.receitaLiquida)}</div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-widest font-bold text-slate-400">Prazo</div>
            <div className="text-sm font-semibold text-slate-700 mt-0.5 flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{formatPrazo(approval)}</div>
            <div className="text-[11px] text-slate-500">{approval.modalidade}</div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-widest font-bold text-slate-400">MOD / MOI</div>
            <div className="text-sm font-semibold text-slate-700 mt-0.5 flex items-center gap-1"><Users className="w-3.5 h-3.5" />{approval.mod} / {approval.moi}</div>
          </div>
        </div>

        <div className="space-y-3">
          <Field label="Escopo" value={approval.escopo} />
          <Field label="Comparativo" value={approval.comparativo} />
          <Field label="Premissas" value={approval.premissas} />
          <Field label="Observações" value={approval.observacoes} />
        </div>

        {approval.motivoCancelamento && (
          <div className="mt-4 p-4 bg-slate-50 border border-slate-200 rounded-xl">
            <div className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1 flex items-center gap-1.5"><Ban className="w-3.5 h-3.5" /> Envio cancelado</div>
            <p className="text-sm text-slate-700">{approval.motivoCancelamento}</p>
          </div>
        )}

        {approval.status === "REJEITADO" && rejection?.comentario && (
          <div className="mt-4 p-4 bg-rose-50 border border-rose-200 rounded-xl">
            <div className="text-xs font-bold text-rose-700 uppercase tracking-wider mb-1">Motivo da rejeição</div>
            <p className="text-sm text-rose-800">{rejection.comentario}</p>
            <div className="text-xs text-rose-600 mt-1">{rejection.nome} · {rejection.funcao}</div>
          </div>
        )}

        {approval.aprovadores.length > 0 && (
          <div className="mt-4">
            <div className="text-xs font-bold text-slate-700 mb-3 uppercase tracking-wider">
              Aprovadores ({approval.aprovadores.length}) · mínimo {approval.quantidadeMinimaAprovadores}
            </div>
            <div className="space-y-2">
              {approval.aprovadores.map((a) => (
                <motion.div
                  key={a.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="border border-slate-200 rounded-xl p-3"
                  data-testid={`approver-row-${a.id}`}
                >
                  <div className="flex items-center gap-3">
                    <ApproverAvatar nome={a.nome} />
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm text-slate-900">{a.nome}</div>
                      <div className="text-xs text-slate-500">{a.funcao}</div>
                    </div>
                    {a.decisao === "APROVADO" && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-2.5 py-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Aprovado
                      </span>
                    )}
                    {a.decisao === "REJEITADO" && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-full px-2.5 py-1">
                        <XCircle className="w-3.5 h-3.5" /> Rejeitado
                      </span>
                    )}
                    {a.decisao === "PENDENTE" && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-full px-2.5 py-1">
                        <Clock className="w-3.5 h-3.5" /> Pendente
                      </span>
                    )}
                  </div>

                  {a.comentario && (
                    <div className="mt-2 text-xs text-slate-600 italic bg-slate-50 rounded-lg p-2 border-l-2 border-slate-300">
                      "{a.comentario}"
                      {a.dataDecisao && <span className="block text-slate-400 not-italic mt-1">{formatDate(a.dataDecisao)}</span>}
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {allowAction && awaiting && (
          <div className="mt-4" data-testid="decision-panel">
            <ApprovalDecisionPanel
              key={`${approval.id}-${approval.versaoId}`}
              approvalId={approval.id}
              versaoId={approval.versaoId}
              onDecided={async () => {
                toast.success("Decisão registrada");
                changed();
              }}
            />
          </div>
        )}

        {canCancel && (
          <div className="mt-4 rounded-xl border border-rose-200 p-4 space-y-3">
            {cancelOpen ? (
              <>
                <Textarea
                  placeholder="Motivo do cancelamento (obrigatório)"
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  rows={2}
                  data-testid="textarea-cancel-reason"
                />
                <div className="flex gap-2">
                  <Button size="sm" variant="destructive" disabled={busy || !cancelReason.trim()} onClick={handleCancel} data-testid="btn-confirm-cancel">
                    Confirmar cancelamento
                  </Button>
                  <Button size="sm" variant="outline" disabled={busy} onClick={() => setCancelOpen(false)}>
                    Voltar
                  </Button>
                </div>
              </>
            ) : (
              <Button size="sm" variant="outline" className="text-rose-700 border-rose-300" onClick={() => setCancelOpen(true)} data-testid="btn-cancel-send">
                <Ban className="w-4 h-4 mr-1" /> Cancelar envio
              </Button>
            )}
          </div>
        )}

        {canRetake && (
          <div className="mt-4">
            <Button size="sm" disabled={busy} onClick={handleRetake} data-testid="btn-new-version">
              <RotateCcw className="w-4 h-4 mr-1" /> Simular nova versão do CRM (mock)
            </Button>
          </div>
        )}

        <ApprovalAttachmentsPanel
          key={`att-${approval.versaoId}-${refreshKey}`}
          approvalId={approval.id}
          versaoId={approval.versaoId}
        />
        <ApprovalVersionsPanel key={`ver-${approval.id}-${refreshKey}`} approvalId={approval.id} />
        <ApprovalHistoryPanel approvalId={approval.id} refreshKey={refreshKey} />
      </DialogContent>
    </Dialog>
  );
}
