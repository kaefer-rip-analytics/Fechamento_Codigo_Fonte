import { useCallback, useMemo } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ApprovalService } from '../services/ApprovalService'
import type { ApprovalStatus } from '../types/approval'
import { emptyCounts } from '../lib/format'
import { getAuthenticatedUser } from '../../MantainAuth/services/AuthService'

export const approvalsQueryKey = ['approvals'] as const

export function useApprovals(status?: ApprovalStatus) {
  const queryClient = useQueryClient()
  const usuario = getAuthenticatedUser()
  const query = useQuery({
    queryKey: [
      ...approvalsQueryKey,
      usuario?.userId ?? '',
      (usuario?.roles ?? []).join(','),
    ],
    queryFn: () => ApprovalService.getAll(),
  })

  const all = useMemo(() => query.data ?? [], [query.data])

  const approvals = useMemo(
    () => (status ? all.filter(item => item.status === status) : all),
    [all, status],
  )

  const counts = useMemo(() => {
    const result = emptyCounts()
    for (const item of all) result[item.status] += 1
    return result
  }, [all])

  const reload = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: approvalsQueryKey })
  }, [queryClient])

  return {
    all,
    approvals,
    counts,
    loading: query.isLoading,
    error: query.error
      ? query.error instanceof Error
        ? query.error.message
        : 'Não foi possível carregar as aprovações.'
      : null,
    reload,
  }
}
