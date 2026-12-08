import { useEffect, useState } from 'react'
import { ApprovalService } from '../services/ApprovalService'
import type { ApprovalVersionSnapshot } from '../types/approval'
import { ApprovalAttachmentsPanel } from './ApprovalAttachmentsPanel'

const labels = {
  EM_PREPARACAO: 'Em preparação',
  ENVIADA: 'Enviada',
  APROVADA: 'Aprovada',
  REJEITADA: 'Rejeitada',
  CANCELADA: 'Cancelada',
}

export function ApprovalVersionsPanel({
  approvalId,
}: {
  approvalId: number
}) {
  const [versions, setVersions] = useState<ApprovalVersionSnapshot[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [leftId, setLeftId] = useState('')
  const [rightId, setRightId] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)
    setVersions([])

    ApprovalService.getVersions(approvalId)
      .then(data => {
        if (active) setVersions(data)
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Erro ao carregar versões.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [approvalId])

  const left = versions.find(v => String(v.versaoId) === leftId)?.dados
  const right = versions.find(v => String(v.versaoId) === rightId)?.dados

  const differences = left && right
    ? [
        { campo: 'Valor Total', antes: left.valorTotal, depois: right.valorTotal },
        { campo: 'Receita Líquida', antes: left.receitaLiquida, depois: right.receitaLiquida },
        { campo: 'Escopo', antes: left.escopo, depois: right.escopo },
        { campo: 'Comparativo', antes: left.comparativo, depois: right.comparativo },
        { campo: 'Premissas', antes: left.premissas, depois: right.premissas },
        { campo: 'Observações', antes: left.observacoes, depois: right.observacoes },
        {
          campo: 'Aprovadores',
          antes: left.aprovadores.map(a => a.nome).sort().join(', '),
          depois: right.aprovadores.map(a => a.nome).sort().join(', '),
        },
      ].filter(item => item.antes !== item.depois)
    : []

  return (
    <section className="mt-5 border-t border-slate-200 pt-5">
      <h3 className="text-xs font-semibold uppercase text-slate-500">
        Versões enviadas
      </h3>

      {loading && <p className="mt-3 text-sm">Carregando...</p>}
      {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}

      {!loading && !error && (
        <div className="mt-3 space-y-3">
          {versions.length >= 2 && (
            <div className="rounded-xl bg-slate-100 p-4">
              <h4 className="mb-3 text-sm font-semibold">Comparar versões</h4>

              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  { label: 'Versão anterior', value: leftId, change: setLeftId },
                  { label: 'Versão posterior', value: rightId, change: setRightId },
                ].map(select => (
                  <label key={select.label} className="text-xs">
                    {select.label}
                    <select
                      value={select.value}
                      onChange={event => select.change(event.target.value)}
                      className="mt-1 block w-full rounded-lg border border-slate-200 bg-white p-2"
                    >
                      <option value="">Selecione</option>
                      {versions.map(version => (
                        <option key={version.versaoId} value={version.versaoId}>
                          Versão {version.numero}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>

              {left && right && (
                leftId === rightId ? (
                  <p className="mt-3 text-sm">Selecione versões diferentes.</p>
                ) : differences.length === 0 ? (
                  <p className="mt-3 text-sm">Nenhuma diferença nos campos comparados.</p>
                ) : (
                  <div className="mt-3 space-y-3">
                    {differences.map(item => (
                      <div key={item.campo} className="rounded-lg bg-white p-3 text-sm">
                        <p className="font-semibold">{item.campo}</p>
                        <p className="mt-1 whitespace-pre-wrap text-red-700">
                          Anterior: {String(item.antes) || 'Não identificado'}
                        </p>
                        <p className="mt-1 whitespace-pre-wrap text-green-700">
                          Posterior: {String(item.depois) || 'Não identificado'}
                        </p>
                      </div>
                    ))}
                  </div>
                )
              )}
            </div>
          )}

          {versions.map(version => (
            <details
              key={version.versaoId}
              className="rounded-xl border border-slate-200 p-4"
              
            >
              <summary className="cursor-pointer text-sm font-semibold">
                Versão {version.numero} · {labels[version.dados.versaoStatus]}
              </summary>

              <div className="mt-3 space-y-2 text-sm">
                <p>Premissas: {version.dados.premissas || 'Não identificado'}</p>
                <p>Comparativo: {version.dados.comparativo || 'Não identificado'}</p>
                <p>Observações: {version.dados.observacoes || 'Não identificado'}</p>

                {version.dados.aprovadores.map(user => (
                  <p key={user.id}>
                    {user.nome} · {user.decisao}
                    {user.comentario && ` · ${user.comentario}`}
                  </p>
                ))}

                {version.dados.motivoCancelamento && (
                  <p className="text-red-600">
                    Cancelamento: {version.dados.motivoCancelamento}
                  </p>
                )}
                <ApprovalAttachmentsPanel
                  approvalId={version.approvalId}
                  versaoId={version.versaoId}
                />
              </div>
            </details>
          ))}

          {versions.length === 0 && (
            <p className="text-sm text-slate-500">Nenhuma versão enviada.</p>
          )}
        </div>
      )}
    </section>
  )
}
