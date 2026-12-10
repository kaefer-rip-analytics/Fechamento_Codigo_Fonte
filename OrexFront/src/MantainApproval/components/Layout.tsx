import { NavLink, Outlet, useLocation } from "react-router-dom";
import { LayoutDashboard, FileEdit, Send, CheckCircle2, XCircle, CircleDot, Users, LogOut } from "lucide-react";
import { motion } from "framer-motion";
import { Toaster } from "sonner";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, testId: "nav-dashboard", end: true },
  { to: "/nao-enviados", label: "Não Enviados", icon: FileEdit, testId: "nav-nao-enviados" },
  { to: "/enviados", label: "Aguardando", icon: Send, testId: "nav-enviados" },
  { to: "/aprovados", label: "Aprovados", icon: CheckCircle2, testId: "nav-aprovados" },
  { to: "/nao-aprovados", label: "Rejeitados", icon: XCircle, testId: "nav-nao-aprovados" },
];

interface LayoutProps {
  onLogout: () => void;
  isAdmin: boolean;
}

export default function Layout({ onLogout, isAdmin }: LayoutProps) {
  const loc = useLocation();
  return (
    <div className="min-h-screen bg-slate-50 flex" data-testid="app-shell">
      <Toaster position="top-right" richColors closeButton />

      {/* Sidebar */}
      <aside className="hidden lg:flex flex-col w-72 bg-white border-r border-slate-200 sticky top-0 h-screen" data-testid="sidebar">
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 flex items-center justify-center shadow-lg shadow-blue-500/25">
              <CircleDot className="w-6 h-6 text-white" strokeWidth={2.5} />
            </div>
            <div>
              <div className="font-display font-extrabold text-slate-900 text-lg tracking-tight">OREX</div>
              <div className="text-[11px] uppercase tracking-widest text-slate-400 font-semibold">Aprovação</div>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <div className="px-3 pb-2 pt-1 text-[10px] uppercase tracking-widest font-bold text-slate-400">Navegação</div>
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = item.end ? loc.pathname === item.to : loc.pathname.startsWith(item.to);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                data-testid={item.testId}
                className={`relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  active
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="active-pill"
                    className="absolute inset-0 rounded-lg ring-1 ring-blue-200 bg-blue-50"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                  />
                )}
                <Icon className={`w-4 h-4 relative z-10 ${active ? "text-blue-600" : ""}`} />
                <span className="relative z-10">{item.label}</span>
              </NavLink>
            );
          })}
          {isAdmin && (
            <NavLink
              to="/usuarios"
              data-testid="nav-usuarios"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            >
              <Users className="w-4 h-4" />
              <span>Usuários</span>
            </NavLink>
          )}
        </nav>

        <div className="px-4 pb-2">
          <button
            type="button"
            onClick={onLogout}
            data-testid="logout-button"
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-700"
          >
            <LogOut className="w-4 h-4" />
            <span>Sair</span>
          </button>
        </div>

        <div className="p-4 border-t border-slate-200">
          <div className="rounded-xl bg-gradient-to-br from-slate-900 to-slate-800 p-4 text-white relative overflow-hidden">
            <div className="absolute inset-0 bg-dot-slate opacity-20" />
            <div className="relative">
              <div className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">Ambiente</div>
              <div className="text-sm font-semibold mt-1">
                {import.meta.env.VITE_USE_APPROVAL_MOCKS === "true" ? "Demonstração · MOCK" : "API configurada"}
              </div>
              <div className="text-xs text-slate-400 mt-2">Aprovações OREX 2026</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="lg:hidden fixed top-0 inset-x-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
              <CircleDot className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-extrabold text-slate-900">OREX</span>
          </div>
          <button
            type="button"
            onClick={onLogout}
            aria-label="Sair"
            data-testid="mobile-logout-button"
            className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
        <div className="flex overflow-x-auto px-3 pb-2 gap-1">
          {NAV.map((item) => {
            const active = item.end ? loc.pathname === item.to : loc.pathname.startsWith(item.to);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                data-testid={`mobile-${item.testId}`}
                className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-medium ${
                  active ? "bg-blue-600 text-white" : "text-slate-600 bg-slate-100"
                }`}
              >
                {item.label}
              </NavLink>
            );
          })}
        </div>
      </div>

      <main className="flex-1 min-w-0 pt-28 lg:pt-0" data-testid="main-content">
        <Outlet />
      </main>
    </div>
  );
}
