import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ApprovalService } from '../services/ApprovalService'
import type { Approval } from '../types/approval'
import { ApprovalHistoryPanel } from './ApprovalHistoryPanel'
import { StatusBadge } from './ui/StatusBadge'
import { ApprovalVersionsPanel } from './ApprovalVersionsPanel'
import { ApprovalDecisionPanel } from './ApprovalDecisionPanel'
import { ApprovalAttachmentsPanel } from './ApprovalAttachmentsPanel'

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

const dateTime = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short',
  timeStyle: 'short',
  timeZone: 'Europe/Berlin',
})

interface Props {
  basePath?: string
}


export function ApprovalDetailsModal({ basePath = '/nao-enviados' }: Props) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [approval, setApproval] = useState<Approval | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [preparation, setPreparation] = useState({
    comparativo: '',
    premissas: '',
    observacoes: '',
  })
  const [saving, setSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')
  const [canceling, setCanceling] = useState(false)
  const canPrepare = approval?.status === 'NAO_ENVIADO' && approval.versaoStatus === 'EM_PREPARACAO'
  const [historyRefreshKey, setHistoryRefreshKey] = useState(0)
  const [preparing, setPreparing] = useState(false)

  useEffect(() => {
    let active = true
    setApproval(null)
    setError(null)

    const approvalId = Number(id)

    if (!Number.isSafeInteger(approvalId) || approvalId <= 0) {
      setError('Identificador inválido.')
      return
    }

    ApprovalService.getById(approvalId)
      .then(data => {
        if (!active) return

        setApproval(data)
        setPreparation({
          comparativo: data.comparativo,
          premissas: data.premissas,
          observacoes: data.observacoes,
        })
        setSaveMessage('')
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Erro ao carregar.')
        }
      })

    return () => {
      active = false
    }
  }, [id])

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') navigate(basePath)
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [navigate, basePath])

  async function savePreparation(): Promise<boolean> {
    if (!approval || saving) return false

    setSaving(true)
    setSaveMessage('')

    try {
      await ApprovalService.updatePreparation(approval.id, preparation)
      setHistoryRefreshKey(value => value + 1)
      setApproval(current => current ? { ...current, ...preparation } : null)
      setSaveMessage('Preparação salva.')
      return true
    } catch (err: unknown) {
      setSaveMessage(err instanceof Error ? err.message : 'Erro ao salvar.')
      return false
    } finally {
      setSaving(false)
    }
  }

  async function cancelApproval() {
    if (!approval || canceling) return

    const motivo = window.prompt('Informe o motivo do cancelamento:')
    if (motivo === null) return

    setCanceling(true)
    setSaveMessage('')

    try {
      await ApprovalService.cancel(approval.id, motivo)
      navigate('/nao-enviados', { replace: true })
    } catch (err: unknown) {
      setSaveMessage(err instanceof Error ? err.message : 'Erro ao cancelar.')
    } finally {
      setCanceling(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="approval-details-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-slate-50 p-6 shadow-xl"
      >
        <header className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs text-indigo-600">
              {approval ? `Aprovação ${approval.numero}` : 'Aprovação'}
            </p>
            <h2 id="approval-details-title" className="mt-1 text-xl font-bold">
              {approval?.titulo ?? 'Detalhes'}
            </h2>
            <p className="mt-2 text-sm text-slate-500">{approval?.cliente}</p>
            {approval && (
              <div className="mt-3">
                <StatusBadge status={approval.status} />
              </div>
            )}
          </div>

          <Link
            to={basePath}
            aria-label="Fechar detalhes"
            autoFocus
            className="rounded px-2 py-1 text-slate-500"
          >
            ✕
          </Link>
        </header>

        {error && <p role="alert" className="text-red-600">{error}</p>}
        {!approval && !error && <p>Carregando...</p>}

        {approval && (
          <>
            <dl className="grid grid-cols-2 gap-4 border-y border-slate-200 py-4 sm:grid-cols-4">
              {[
                ['Valor total', currency.format(approval.valorTotal)],
                ['Receita líquida', currency.format(approval.receitaLiquida)],
                ['Prazo', `${approval.prazo} ${approval.tipoDuracao === 'DIAS' ? 'dias' : 'meses'}`],
                ['MOD / MOI', `${approval.mod} / ${approval.moi} pessoas`],
                ['Proposta', approval.codigoProposta],
                ['Revisão / Versão', `${approval.revisao} / ${approval.versaoNumero}`],
                ['Filial', approval.filial],
                ['Modalidade', approval.modalidade],
                ['Data de Entrega (Europe/Berlin)', approval.dataEntrega ? dateTime.format(new Date(approval.dataEntrega)) : 'Não identificado',],
                ['Tipo de Valor', approval.tipoValor || 'Não identificado'],
                ['Total MO', `${approval.mod + approval.moi} pessoas`],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-xs text-slate-500">{label}</dt>
                    <dd className="mt-1 text-sm font-semibold">{value}</dd>
                  </div>
                ))}
              </dl>

            <div className="space-y-4 py-5">
              {[
                ['Escopo', approval.escopo],
                ['Comparativo', approval.comparativo],
                ['Premissas', approval.premissas],
                ['Observações', approval.observacoes],
              ].map(([label, value]) => (
                <div key={label}>
                  <h3 className="text-xs font-semibold uppercase text-slate-500">
                    {label}
                  </h3>
                  {canPrepare && label !== 'Escopo' ? (
                    <textarea
                      aria-label={label}
                      value={
                        label === 'Comparativo'
                          ? preparation.comparativo
                          : label === 'Premissas'
                            ? preparation.premissas
                            : preparation.observacoes
                      }
                      disabled={saving}
                      onChange={event => {
                        const field = label === 'Comparativo'
                          ? 'comparativo'
                          : label === 'Premissas'
                            ? 'premissas'
                            : 'observacoes'

                        setPreparation(current => ({
                          ...current,
                          [field]: event.target.value,
                        }))
                        setSaveMessage('')
                      }}
                      className="mt-2 min-h-24 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm"
                    />
                  ) : (
                    <p className="mt-2 whitespace-pre-wrap text-sm">
                      {value || 'Não identificado'}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {approval.aprovadores.length > 0 && (
              <div className="mb-5 space-y-3">
                <h3 className="text-xs font-semibold uppercase text-slate-500">
                  Aprovadores ({approval.aprovadores.length})
                </h3>

                {approval.aprovadores.map(user => (
                  <div
                    key={user.id}
                    className="rounded-xl border border-slate-200 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold">{user.nome}</p>
                        <p className="text-xs text-slate-500">{user.funcao}</p>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs ${
                          user.decisao === 'APROVADO'
                            ? 'bg-[#13a538]/10 text-[#13a538]'
                            : user.decisao === 'REJEITADO'
                              ? 'bg-[#e63719]/10 text-[#e63719]'
                              : 'bg-[#f5d700]/15 text-[#2c414a]'
                        }`}
                      >
                        {user.decisao === 'APROVADO'
                          ? 'Aprovado'
                          : user.decisao === 'REJEITADO'
                            ? 'Rejeitado'
                            : 'Pendente'}
                      </span>
                    </div>

                    {user.comentario && (
                      <p className="mt-3 whitespace-pre-wrap text-sm italic text-slate-600">
                        {user.comentario}
                      </p>
                    )}
                    {user.dataDecisao && (
                      <p className="mt-2 text-xs text-slate-500">
                        {dateTime.format(new Date(user.dataDecisao))} (Europe/Berlin)
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {approval.status === 'REJEITADO' && (
              <div className="mb-5 rounded-xl border border-[#e63719]/20 bg-[#e63719]/5 p-4">
                <h3 className="text-xs font-semibold text-[#e63719]">
                  MOTIVO DA REJEIÇÃO
                </h3>
                <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">
                  {approval.aprovadores.find(a => a.decisao === 'REJEITADO')?.comentario
                    || 'Não identificado'}
                </p>
              </div>
            )}

            {canPrepare && (
              <div className="mb-5">
                <button
                  type="button"
                  onClick={() => void savePreparation()}
                  disabled={saving}
                  className="rounded-xl bg-slate-800 px-4 py-2 text-sm text-white disabled:opacity-50"
                >
                  {saving ? 'Salvando...' : 'Salvar preparação'}
                </button>
                <p role="status" className="mt-2 text-sm">{saveMessage}</p>
              </div>
            )}

            {canPrepare && (
              <footer className="flex items-center justify-between gap-4 border-t border-slate-200 pt-4">
                <p className="text-xs text-slate-500">
                  Mínimo: {approval.quantidadeMinimaAprovadores} aprovador(es)
                </p>
                <button
                  type="button"
                  disabled={saving}
                  onClick={async () => {
                    if (await savePreparation()) {
                      navigate(`/nao-enviados/${approval.id}/aprovadores`)
                    }
                  }}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                >
                  Selecionar aprovadores
                </button>
              </footer>
            )}

            {approval.status === 'AGUARDANDO_APROVACAO' && (
              <div className="mt-5">
                <button
                  type="button"
                  disabled={canceling}
                  onClick={() => void cancelApproval()}
                  className="rounded-xl border border-[#e63719] px-4 py-2 text-sm text-[#e63719] disabled:opacity-50"
                >
                  {canceling ? 'Cancelando...' : 'Cancelar envio'}
                </button>
                <p role="status" className="mt-2 text-sm">{saveMessage}</p>
              </div>
            )}

            {approval.versaoStatus === 'CANCELADA' && (
              <div className="mt-5 rounded-xl bg-slate-100 p-4 text-sm">
                <p className="font-semibold">Versão cancelada</p>
                <p className="mt-2">{approval.motivoCancelamento}</p>
                <p className="mt-2 text-slate-500">
                  As decisões anteriores permanecem no histórico, sem efeito.
                </p>
              </div>
            )}

            {import.meta.env.VITE_USE_APPROVAL_MOCKS === 'true' &&
              ['CANCELADA', 'REJEITADA'].includes(approval.versaoStatus) && (
                <div className="mt-5">
                  <button
                    type="button"
                    disabled={preparing}
                    onClick={async () => {
                      setPreparing(true)
                      setSaveMessage('')

                      try {
                        await ApprovalService.prepareNewVersion(approval.id)
                        const updated = await ApprovalService.getById(approval.id)
                        setApproval(updated)
                        setPreparation({
                          comparativo: updated.comparativo,
                          premissas: updated.premissas,
                          observacoes: updated.observacoes,
                        })
                        navigate(`/nao-enviados/${approval.id}`, { replace: true })
                      } catch (err: unknown) {
                        setSaveMessage(
                          err instanceof Error ? err.message : 'Erro ao preparar versão.',
                        )
                      } finally {
                        setPreparing(false)
                      }
                    }}
                    className="rounded-xl bg-indigo-600 px-4 py-2 text-sm text-white disabled:opacity-50"
                  >
                    {preparing ? 'Preparando...' : 'Simular nova versão (MOCK)'}
                  </button>
                  <p role="status" className="mt-2 text-sm">{saveMessage}</p>
                </div>
              )}

            {approval.status === 'AGUARDANDO_APROVACAO' && (
              <ApprovalDecisionPanel
                approvalId={approval.id}
                onDecided={async () => {
                  const updated = await ApprovalService.getById(approval.id)
                  setApproval(updated)
                  setHistoryRefreshKey(value => value + 1)

                  const path = updated.status === 'APROVADO'
                    ? '/aprovados'
                    : updated.status === 'REJEITADO'
                      ? '/nao-aprovados'
                      : '/aguardando-aprovacao'

                  navigate(`${path}/${updated.id}`, { replace: true })
                }}
              />
            )}

            <ApprovalAttachmentsPanel
              approvalId={approval.id}
              versaoId={approval.versaoId}
              canEdit={canPrepare}
            />

            <ApprovalVersionsPanel
              key={`${approval.id}-${historyRefreshKey}`}
              approvalId={approval.id}
            />

            <ApprovalHistoryPanel
              approvalId={approval.id}
              refreshKey={historyRefreshKey}
            />
          </>
        )}
      </section>
    </div>
  )
}
