import { useState } from 'react'
import { changeUserStatus } from '../services/MantainUserService'

export function useChangeUserStatus() {
  const [carregando, setCarregando] = useState(false)

  async function executar(id: string, novoStatus: boolean, motivo: string) {
    try {
      setCarregando(true)

      await changeUserStatus(id, novoStatus, motivo)
    } finally {
      setCarregando(false)
    }
  }

  return {
    alterarStatus: executar,
    carregando,
  }
}