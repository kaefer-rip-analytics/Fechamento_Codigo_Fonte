import { useState } from 'react'
import { Power } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import type { User } from '../types/user'

const MAX_MOTIVO = 500

interface Props {
  user: User | null
  carregando?: boolean
  onConfirmar: (user: User, motivo: string) => Promise<void>
  onOpenChange: (open: boolean) => void
}

export function UserStatusDialog({ user, carregando = false, onConfirmar, onOpenChange }: Props) {
  const [motivo, setMotivo] = useState('')

  if (!user) return null

  const desativar = user.ativo
  const motivoTratado = motivo.trim()
  const valido = motivoTratado.length > 0 && motivoTratado.length <= MAX_MOTIVO

  return (
    <Dialog open={!!user} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" data-testid="user-status-dialog">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${desativar ? 'bg-rose-100' : 'bg-emerald-100'}`}>
              <Power className={`h-5 w-5 ${desativar ? 'text-rose-700' : 'text-emerald-700'}`} />
            </div>
            <div className="min-w-0">
              <div className="truncate text-xs font-semibold text-slate-500">{user.nome}</div>
              <DialogTitle className="font-display text-xl">
                {desativar ? 'Desativar usuário' : 'Reativar usuário'}
              </DialogTitle>
            </div>
          </div>
        </DialogHeader>

        <div className="pt-2">
          <Label htmlFor="status-motivo">Motivo</Label>
          <Textarea
            id="status-motivo"
            rows={4}
            maxLength={MAX_MOTIVO}
            value={motivo}
            onChange={(event) => setMotivo(event.target.value)}
            placeholder={`Informe o motivo para ${desativar ? 'desativar' : 'reativar'} o usuário.`}
            data-testid="input-motivo"
          />
          <div className="mt-1 text-right font-mono text-[11px] text-slate-400">
            {motivoTratado.length}/{MAX_MOTIVO}
          </div>
        </div>

        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} data-testid="btn-cancelar-status">
            Cancelar
          </Button>
          <Button
            variant={desativar ? 'destructive' : 'default'}
            disabled={!valido || carregando}
            onClick={() => onConfirmar(user, motivoTratado)}
            data-testid="btn-confirmar-status"
          >
            {carregando ? 'Salvando...' : desativar ? 'Desativar' : 'Reativar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
