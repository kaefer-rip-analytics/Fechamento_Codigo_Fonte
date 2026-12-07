import { useEffect, useState } from 'react'
import { listHistory } from '../services/HistoryService'
import type { History } from '../types/history'

export function useHistory(entidade: string, registroId: string) {
  const [historicos, setHistoricos] = useState<History[]>([])
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState('')

  useEffect(() => {
    let ativo = true

    setHistoricos([])
    setErro('')

    if (!entidade || !registroId) {
      setCarregando(false)
      return
    }

    setCarregando(true)

    listHistory(entidade, registroId)
      .then(dados => {
        if (ativo) setHistoricos(dados)
      })
      .catch(() => {
        if (ativo) setErro('Não foi possível carregar o histórico.')
      })
      .finally(() => {
        if (ativo) setCarregando(false)
      })

    return () => {
      ativo = false
    }
  }, [entidade, registroId])

  return { historicos, carregando, erro }
}
