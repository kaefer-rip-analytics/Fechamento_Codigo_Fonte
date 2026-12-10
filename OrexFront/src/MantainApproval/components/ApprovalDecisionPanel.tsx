import { useEffect, useState } from 'react'
import { ApprovalService } from '../services/ApprovalService'
import type { Approver } from '../types/approval'

interface Props {
  approvalId: number
  versaoId: number,
  onDecided: () => Promise<void>
}

export function ApprovalDecisionPanel({ approvalId, versaoId, onDecided }: Props) {
    const [allowed, setAllowed] = useState(false)
    const [comment, setComment] = useState('')
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const mockMode = import.meta.env.VITE_USE_APPROVAL_MOCKS === 'true'
    const [users, setUsers] = useState<Approver[]>([])
    const [testUserId, setTestUserId] = useState(ApprovalService.getTestApproverId(),)

    useEffect(() => {
        if (!mockMode) return
        let active = true

        ApprovalService.getApprovers()
            .then(data => {
            if (active) setUsers(data)
            })
            .catch((err: unknown) => {
            if (active) {
                setError(err instanceof Error ? err.message : 'Erro ao carregar contas.')
            }
            })

        return () => {
            active = false
        }
        }, [mockMode])

    useEffect(() => {
        let active = true

        ApprovalService.canDecide(approvalId, versaoId)
        .then(value => {
            if (active) setAllowed(value)
        })
        .catch((err: unknown) => {
            if (active) {
            setError(err instanceof Error ? err.message : 'Erro ao consultar permissão.')
            }
        })

        return () => {
        active = false
        }
    }, [approvalId, versaoId])

    async function decide(status: 'APROVADO' | 'REJEITADO') {
        setSaving(true)
        setError('')

        try {
        await ApprovalService.decide(approvalId, versaoId, status, comment)
        setAllowed(false)
        await onDecided()
        } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Erro ao registrar decisão.')
        } finally {
        setSaving(false)
        }
    }

    return (
    <>
        {mockMode && (
        <label className="my-4 block text-sm">
            Conta de teste (MOCK)
            <select
            value={testUserId}
            disabled={saving}
            onChange={async event => {
                const id = event.target.value
                setError('')
                setComment('')
                setAllowed(false)

                try {
                ApprovalService.setTestApprover(id)
                setTestUserId(id)
                setAllowed(await ApprovalService.canDecide(approvalId, versaoId))
                } catch (err: unknown) {
                setError(err instanceof Error ? err.message : 'Erro ao trocar conta.')
                }
            }}
            className="mt-2 block w-full rounded-xl border border-slate-200 p-3"
            >
            {users.map(user => (
                <option key={user.id} value={user.id}>
                {user.nome}
                </option>
            ))}
            </select>
        </label>
        )}

        {!allowed && (
        <p className="my-3 text-sm text-slate-500">
            {error || 'Esta conta não possui decisão pendente nesta versão.'}
        </p>
        )}

        {allowed && (
            <section className="my-5 rounded-xl border border-slate-200 p-4">
                <h3 className="text-sm font-semibold">Registrar minha decisão</h3>

                <textarea
                aria-label="Comentário da decisão"
                placeholder="Comentário obrigatório para rejeitar."
                value={comment}
                disabled={saving}
                onChange={event => setComment(event.target.value)}
                className="mt-3 min-h-24 w-full rounded-xl border border-slate-200 p-3 text-sm"
                />

                {error && (
                <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>
                )}

                <div className="mt-3 flex gap-3">
                <button
                    type="button"
                    disabled={saving}
                    onClick={() => void decide('APROVADO')}
                    className="rounded-xl bg-[#13a538] px-4 py-2 text-sm text-white disabled:opacity-50"
                >
                    Aprovar
                </button>
                <button
                    type="button"
                    disabled={saving || !comment.trim()}
                    onClick={() => void decide('REJEITADO')}
                    className="rounded-xl bg-[#e63719] px-4 py-2 text-sm text-white disabled:opacity-50"
                >
                    Rejeitar
                </button>
                </div>
            </section>
        )}
    </>
    )
}