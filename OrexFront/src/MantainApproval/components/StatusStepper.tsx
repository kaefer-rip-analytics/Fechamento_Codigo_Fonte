import { motion } from "framer-motion";
import { FileEdit, Send, CheckCircle2, Check, type LucideIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { ApprovalCounts } from "@/lib/format";
import type { ApprovalStatus } from "@/types/approval";

interface Step {
  id: "NAO_ENVIADO" | "AGUARDANDO_APROVACAO" | "DECISAO";
  label: string;
  sub: string;
  icon: LucideIcon;
  route: string;
  color: string;
}

interface StatusStepperProps {
  currentStatus: ApprovalStatus;
  counts?: Partial<ApprovalCounts>;
}

const STEPS: Step[] = [
  { id: "NAO_ENVIADO", label: "Não Enviado", sub: "Rascunho", icon: FileEdit, route: "/nao-enviados", color: "slate" },
  { id: "AGUARDANDO_APROVACAO", label: "Aguardando Aprovação", sub: "Em análise", icon: Send, route: "/enviados", color: "amber" },
  { id: "DECISAO", label: "Decisão Final", sub: "Aprovado / Rejeitado", icon: CheckCircle2, route: "/aprovados", color: "emerald" },
];

export default function StatusStepper({ currentStatus, counts = {} }: StatusStepperProps) {
  const navigate = useNavigate();
  const currentIdx = currentStatus === "NAO_ENVIADO" ? 0 : currentStatus === "AGUARDANDO_APROVACAO" ? 1 : 2;
  const rejected = currentStatus === "REJEITADO";

  return (
    <div
      className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 border border-slate-800 shadow-xl mb-8"
      data-testid="status-stepper"
    >
      <div className="absolute inset-0 bg-dot-slate opacity-25" />
      <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-blue-500/10 blur-3xl" />
      <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-indigo-500/10 blur-3xl" />

      <div className="relative p-6 md:p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="text-[10px] uppercase tracking-[0.2em] font-bold text-blue-300/80">Fluxo do processo</div>
            <h3 className="font-display text-white text-xl md:text-2xl font-bold mt-1">Andamento da Aprovação OREX</h3>
          </div>
          <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> ao vivo
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 md:gap-6 relative">
          {/* connector line */}
          <div className="absolute top-6 md:top-7 left-[16%] right-[16%] h-0.5 bg-slate-700 rounded-full">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(currentIdx / (STEPS.length - 1)) * 100}%` }}
              transition={{ duration: 0.9, ease: "easeOut" }}
              className={`h-full rounded-full ${rejected ? "bg-gradient-to-r from-blue-500 to-rose-500" : "bg-gradient-to-r from-blue-500 to-emerald-400"}`}
            />
          </div>

          {STEPS.map((step, i) => {
            const isActive = i === currentIdx;
            const isDone = i < currentIdx;
            const Icon = step.icon;
            const countKey = step.id === "DECISAO"
              ? (counts.APROVADO || 0) + (counts.REJEITADO || 0)
              : counts[step.id] || 0;

            const nodeCls = isActive
              ? rejected
                ? "bg-rose-500 border-rose-400 text-white pulse-ring"
                : "bg-blue-500 border-blue-400 text-white pulse-ring"
              : isDone
                ? "bg-emerald-500 border-emerald-400 text-white"
                : "bg-slate-800 border-slate-700 text-slate-400";

            return (
              <button
                key={step.id}
                onClick={() => navigate(step.route)}
                data-testid={`stepper-node-${step.id}`}
                className="group relative flex flex-col items-center text-center focus:outline-none"
              >
                <motion.div
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: i * 0.1, type: "spring", stiffness: 200 }}
                  className={`relative z-10 w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center border-2 shadow-lg transition-transform group-hover:scale-105 ${nodeCls}`}
                >
                  {isDone ? <Check className="w-5 h-5 md:w-6 md:h-6" strokeWidth={3} /> : <Icon className="w-5 h-5 md:w-6 md:h-6" />}
                  {isActive && (
                    <span className="absolute -top-1.5 -right-1.5 bg-white text-slate-900 text-[10px] font-bold rounded-full min-w-[20px] h-5 px-1.5 flex items-center justify-center shadow-md">
                      {countKey}
                    </span>
                  )}
                </motion.div>

                <div className="mt-3">
                  <div className={`text-xs md:text-sm font-bold ${isActive ? "text-white" : isDone ? "text-emerald-300" : "text-slate-400"}`}>
                    {step.label}
                  </div>
                  <div className="text-[10px] md:text-xs text-slate-500 mt-0.5">{step.sub}</div>
                </div>

                {i === 2 && (
                  <div className="mt-2 flex gap-1.5">
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      {counts.APROVADO || 0} ok
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30">
                      {counts.REJEITADO || 0} rej
                    </span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
