import { useState } from 'react'

import { LoginPage } from './src/MantainAuth/pages/LoginPage'

import { ApprovalRoutes } from './src/MantainApproval/ApprovalRoutes'

import { ChangePasswordPage } from './src/MantainAuth/pages/ChangePasswordPage'

import { isAuthenticated, logout, getAuthenticatedUser } from './src/MantainAuth/services/AuthService'

function App() {
  const [
    autenticado,
    setAutenticado,
  ] = useState(isAuthenticated())

  const usuario = getAuthenticatedUser()

  const isAdmin = usuario?.roles.includes('ADMIN') ?? false
  const mockMode = import.meta.env.VITE_USE_APPROVAL_MOCKS === 'true'
  
  function sair() {
    logout()
    setAutenticado(false)
    setDeveAlterarSenha(false)
  }

  const [deveAlterarSenha, setDeveAlterarSenha] = useState(
  getAuthenticatedUser()?.deveAlterarSenha ?? false,
)

  if (!autenticado) {
    return (
      <LoginPage
        onLogin={() => {
          setDeveAlterarSenha(
            getAuthenticatedUser()?.deveAlterarSenha ?? false,
          )
          setAutenticado(true)
        }}
      />
    )
  }

  if (deveAlterarSenha) {
    return (
      <ChangePasswordPage
        onConcluido={() => setDeveAlterarSenha(false)}
      />
    )
  }

  if (!isAdmin && !mockMode) {
  return (
    <main className="p-6">
      <p>Você não possui acesso à administração de usuários.</p>
      <button type="button" onClick={sair}>
        Sair
      </button>
    </main>
    )
  }

  return (
    <ApprovalRoutes
    onLogout={sair}
    isAdmin={isAdmin}
    />
  )
}

export default App