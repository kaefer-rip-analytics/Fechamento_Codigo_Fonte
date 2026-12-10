import { useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import Layout from './components/Layout'
import { MantainUserPage } from '../MantainUser/pages/MantainUserPage'
import Dashboard from './pages/Dashboard'
import NaoEnviados from './pages/NaoEnviados'
import Enviados from './pages/Enviados'
import Aprovados from './pages/Aprovados'
import NaoAprovados from './pages/NaoAprovados'

interface Props {
  onLogout: () => void
  isAdmin: boolean
}

export function ApprovalRoutes({ onLogout, isAdmin }: Props) {
  const [queryClient] = useState(() => new QueryClient())

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout onLogout={onLogout} isAdmin={isAdmin} />}>
            <Route index element={<Dashboard />} />
            <Route path="nao-enviados" element={<NaoEnviados />} />
            <Route path="enviados" element={<Enviados />} />
            <Route path="aprovados" element={<Aprovados />} />
            <Route path="nao-aprovados" element={<NaoAprovados />} />
          </Route>

          <Route
            path="/usuarios"
            element={
              isAdmin
                ? <MantainUserPage onLogout={onLogout} />
                : <Navigate to="/" replace />
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
