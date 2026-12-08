import { NavLink, Outlet } from 'react-router-dom'

interface Props {
  onLogout: () => void
}

const menu = [
  { path: '/dashboard', label: 'Dashboard' },
  { path: '/nao-enviados', label: 'Não Enviados' },
  { path: '/aguardando-aprovacao', label: 'Aguardando Aprovação' },
  { path: '/aprovados', label: 'Aprovados' },
  { path: '/nao-aprovados', label: 'Não Aprovados' },
]

export function ApprovalLayout({ onLogout }: Props) {
  const mockMode = import.meta.env.VITE_USE_APPROVAL_MOCKS === 'true'

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 md:flex">
      <aside className="flex flex-col border-r border-slate-200 bg-white md:fixed md:inset-y-0 md:w-60">
        <header className="border-b border-slate-200 p-6">
          <strong className="text-xl">OREX</strong>
          <p className="text-xs tracking-widest text-slate-400">
            APROVAÇÃO
          </p>
        </header>

        <nav aria-label="Navegação principal" className="flex-1 p-4">
          <p className="mb-3 text-xs uppercase text-slate-400">
            Navegação
          </p>

          {menu.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `mb-1 block rounded-xl border px-3 py-3 text-sm ${
                  isActive
                    ? 'border-indigo-200 bg-indigo-50 text-indigo-600'
                    : 'border-transparent text-slate-600 hover:bg-slate-50'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <footer className="space-y-3 border-t border-slate-200 p-4">
          <div className="rounded-xl bg-slate-900 p-4 text-white">
            <p className="text-xs text-slate-400">AMBIENTE</p>
            <p className="mt-1 text-sm font-semibold">
              {mockMode ? 'Demonstração • MOCK' : 'API configurada'}
            </p>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="w-full rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100"
          >
            Sair
          </button>
        </footer>
      </aside>

      <main className="min-w-0 flex-1 p-6 md:ml-60 md:p-10">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
