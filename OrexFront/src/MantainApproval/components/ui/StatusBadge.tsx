import type { ApprovalStatus } from '../../types/approval'

const config = {
  NAO_ENVIADO: {
    label: 'Não Enviado',
    color: 'bg-slate-100 text-[#2c414a]',
  },
  AGUARDANDO_APROVACAO: {
    label: 'Aguardando Aprovação',
    color: 'bg-[#f5d700]/15 text-[#2c414a]',
  },
  APROVADO: {
    label: 'Aprovado',
    color: 'bg-[#13a538]/10 text-[#13a538]',
  },
  REJEITADO: {
    label: 'Rejeitado',
    color: 'bg-[#e63719]/10 text-[#e63719]',
  },
}

export function StatusBadge({ status }: { status: ApprovalStatus }) {
  const item = config[status]

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs ${item.color}`}
    >
      {item.label}
    </span>
  )
}
