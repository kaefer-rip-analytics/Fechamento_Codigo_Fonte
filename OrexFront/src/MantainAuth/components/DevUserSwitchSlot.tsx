import { Suspense, lazy } from 'react'

// MOCK: troca de usuário em desenvolvimento. O glob é opcional: se a pasta dev/ for apagada,
// o loader fica indefinido e nada é exibido.
const loader = Object.values(
  import.meta.glob<{ default: React.ComponentType<{ variant: 'sidebar' | 'login' }> }>(
    '../dev/DevUserSwitcher.tsx',
  ),
)[0]

const isDevUserSwitch =
  import.meta.env.DEV &&
  import.meta.env.VITE_DEV_USER_SWITCH === 'true' &&
  loader !== undefined

const DevUserSwitcher = isDevUserSwitch ? lazy(loader!) : null

export function DevUserSwitchSlot({ variant }: { variant: 'sidebar' | 'login' }) {
  if (!DevUserSwitcher) return null

  return (
    <Suspense fallback={null}>
      <DevUserSwitcher variant={variant} />
    </Suspense>
  )
}
