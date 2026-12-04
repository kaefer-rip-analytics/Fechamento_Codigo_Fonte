import { useState } from 'react'

import { LoginPage } from './src/MantainAuth/pages/LoginPage'

import { MantainUserPage } from './src/MantainUser/pages/MantainUserPage'

import { ChangePasswordPage } from './src/MantainAuth/pages/ChangePasswordPage'

import { isAuthenticated, logout, getAuthenticatedUser } from './src/MantainAuth/services/AuthService'

function App() {
  const [
    autenticado,
    setAutenticado,
  ] = useState(isAuthenticated())

  const usuario = getAuthenticatedUser()
  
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

  if (!usuario?.roles.includes('ADMIN')) {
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
    <MantainUserPage
    onLogout={sair}
    />
  )
}

export default App