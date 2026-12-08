import { useCallback, useEffect, useState } from 'react'
import { ApprovalService } from '../services/ApprovalService'
import type { Approval, ApprovalStatus } from '../types/approval'

export function useApprovals(status?: ApprovalStatus) {
  const [approvals, setApprovals] = useState<Approval[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const reload = useCallback(() => {
    setReloadKey(value => value + 1)
  }, [])

  useEffect(() => {
    let active = true

    setLoading(true)
    setError(null)
    setApprovals([])

    ApprovalService.getAll(status)
      .then(data => {
        if (active) setApprovals(data)
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Não foi possível carregar as aprovações.',
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [status, reloadKey])

  return { approvals, loading, error, reload }
}
