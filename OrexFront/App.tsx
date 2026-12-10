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

  return (
    <ApprovalRoutes
    onLogout={sair}
    isAdmin={isAdmin}
    />
  )
}

export default App