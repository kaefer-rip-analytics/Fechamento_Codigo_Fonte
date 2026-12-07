import { api } from '../../services/api'
import type { History } from '../types/history'

export async function listHistory(
  entidade: string,
  registroId: string,
): Promise<History[]> {
  const response = await api.get<History[]>('/history', {
    params: { entidade, registroId },
  })

  return response.data
}
