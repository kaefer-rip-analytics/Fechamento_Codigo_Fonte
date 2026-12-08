import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ApprovalLayout } from './components/ApprovalLayout'
import { MantainUserPage } from '../MantainUser/pages/MantainUserPage'
import { MantainApproval } from './pages/MantainApproval'
import { ApprovalDetailsModal } from './components/ApprovalDetailsModal'
import { ApproversModal } from './components/ApproversModal'
import type { ApprovalStatus } from './types/approval'
import { Dashboard } from './pages/Dashboard'

interface Props {
  onLogout: () => void
  isAdmin: boolean
}

const sections: {
  path: string
  title: string
  status: ApprovalStatus
}[] = [
  { path: 'nao-enviados', title: 'Não Enviados', status: 'NAO_ENVIADO' },
  { path: 'aguardando-aprovacao', title: 'Aguardando Aprovação', status: 'AGUARDANDO_APROVACAO' },
  { path: 'aprovados', title: 'Aprovados', status: 'APROVADO' },
  { path: 'nao-aprovados', title: 'Não Aprovados', status: 'REJEITADO' },
]

export function ApprovalRoutes({ onLogout, isAdmin }: Props) {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<ApprovalLayout onLogout={onLogout} />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />

          {sections.map(({ path, status }) => (
            <Route key={path} path={path}>
              <Route index element={<MantainApproval status={status} />} />
              <Route
                path=":id"
                element={
                  <>
                    <MantainApproval status={status} />
                    <ApprovalDetailsModal basePath={`/${path}`} />
                  </>
                }
              />
              {path === 'nao-enviados' && (
                <Route
                  path=":id/aprovadores"
                  element={
                    <>
                      <MantainApproval />
                      <ApproversModal />
                    </>
                  }
                />
              )}
            </Route>
          ))}
        </Route>

        <Route
          path="/usuarios"
          element={
            isAdmin
              ? <MantainUserPage onLogout={onLogout} />
              : <Navigate to="/dashboard" replace />
          }
        />

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
