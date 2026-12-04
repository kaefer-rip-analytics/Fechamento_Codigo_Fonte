import { useState, type FormEvent } from 'react'
import { isAxiosError } from 'axios'
import { alterarSenha } from '../services/AuthService'

interface Props {
  onConcluido: () => void
}

export function ChangePasswordPage({ onConcluido }: Props) {
  const [senhaAtual, setSenhaAtual] = useState('')
  const [novaSenha, setNovaSenha] = useState('')
  const [confirmacao, setConfirmacao] = useState('')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  async function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErro('')

    if (novaSenha !== confirmacao) {
      setErro('A confirmação não corresponde à nova senha.')
      return
    }

    try {
      setCarregando(true)
      await alterarSenha({ senhaAtual, novaSenha })
      onConcluido()
    } catch (error: unknown) {
      setErro(
        isAxiosError(error)
          ? error.response?.data?.mensagem ?? 'Não foi possível alterar a senha.'
          : 'Não foi possível alterar a senha.',
      )
    } finally {
      setCarregando(false)
    }
  }

  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="mb-4 text-xl font-bold">Alterar senha temporária</h1>

      <form onSubmit={salvar} className="space-y-4">
        <label className="block">
          Senha atual
          <input
            type="password"
            autoComplete="current-password"
            required
            value={senhaAtual}
            onChange={e => setSenhaAtual(e.target.value)}
            className="block w-full rounded border p-2"
          />
        </label>

        <label className="block">
          Nova senha
          <input
            type="password"
            autoComplete="new-password"
            required
            minLength={6}
            value={novaSenha}
            onChange={e => setNovaSenha(e.target.value)}
            className="block w-full rounded border p-2"
          />
        </label>

        <label className="block">
          Confirmar nova senha
          <input
            type="password"
            autoComplete="new-password"
            required
            minLength={6}
            value={confirmacao}
            onChange={e => setConfirmacao(e.target.value)}
            className="block w-full rounded border p-2"
          />
        </label>

        {erro && <p role="alert" className="text-red-600">{erro}</p>}

        <button type="submit" disabled={carregando}>
          {carregando ? 'Salvando...' : 'Alterar senha'}
        </button>
      </form>
    </main>
  )
}
