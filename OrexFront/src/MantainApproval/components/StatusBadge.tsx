import { statusLabel } from "@/lib/format";
import type { ApprovalStatus } from "@/types/approval";
import { FileEdit, Clock, CheckCircle2, XCircle, type LucideIcon } from "lucide-react";

interface StatusBadgeProps {
  status: ApprovalStatus;
  size?: "sm" | "md";
  className?: string;
}

const CFG: Record<ApprovalStatus, { cls: string; icon: LucideIcon }> = {
  NAO_ENVIADO: {
    cls: "bg-slate-100 text-slate-700 border-slate-200",
    icon: FileEdit,
  },
  AGUARDANDO_APROVACAO: {
    cls: "bg-amber-50 text-amber-700 border-amber-200",
    icon: Clock,
  },
  APROVADO: {
    cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
    icon: CheckCircle2,
  },
  REJEITADO: {
    cls: "bg-rose-50 text-rose-700 border-rose-200",
    icon: XCircle,
  },
};

export default function StatusBadge({ status, size = "md", className = "" }: StatusBadgeProps) {
  const cfg = CFG[status] || CFG.NAO_ENVIADO;
  const Icon = cfg.icon;
  const padCls = size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-3 py-1 text-xs";
  return (
    <span
      data-testid={`status-badge-${status}`}
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold border ${cfg.cls} ${padCls} ${className}`}
    >
      <Icon className={size === "sm" ? "w-3 h-3" : "w-3.5 h-3.5"} strokeWidth={2.5} />
      {statusLabel[status]}
    </span>
  );
}
