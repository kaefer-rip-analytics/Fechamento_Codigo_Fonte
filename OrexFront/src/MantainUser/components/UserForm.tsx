import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Save, UserPlus, UserCog } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { userSchema, type UserFormData, createUserSchema } from '../schemas/userSchema'
import { roles, roleLabels } from '../types/roles'
import { selectClass } from '../lib/ui'
import type { User } from '../types/user'

interface Props {
  open: boolean
  user?: User | null
  carregando?: boolean
  onSalvar: (dados: UserFormData) => Promise<void>
  onOpenChange: (open: boolean) => void
}

function FieldError({ message }: { message?: string }) {
  return message ? <p className="mt-1 text-xs text-rose-600">{message}</p> : null
}

export function UserForm({
  open,
  user,
  carregando = false,
  onSalvar,
  onOpenChange,
}: Props) {
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UserFormData>({
    resolver: zodResolver(user ? userSchema : createUserSchema),
    defaultValues: {
      nome: '',
      email: '',
      role: '',
      funcao: '',
      ativo: true,
      password: '',
    },
  })

  useEffect(() => {
    if (!open) return

    reset({
      nome: user?.nome ?? '',
      email: user?.email ?? '',
      role: user?.roles?.[0] ?? '',
      funcao: user?.funcao ?? '',
      ativo: user?.ativo ?? true,
      password: '',
    })
  }, [open, user, reset])

  const Icon = user ? UserCog : UserPlus

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg" data-testid="user-form-dialog">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
              <Icon className="h-5 w-5 text-blue-700" />
            </div>
            <div>
              <div className="text-xs font-semibold text-blue-600">Cadastro de usuários</div>
              <DialogTitle className="font-display text-xl">
                {user ? 'Editar usuário' : 'Novo usuário'}
              </DialogTitle>
            </div>
          </div>
        </DialogHeader>

        <form id="user-form" onSubmit={handleSubmit(onSalvar)} className="space-y-4 pt-2">
          <div>
            <Label htmlFor="user-nome">Nome</Label>
            <Input id="user-nome" {...register('nome')} aria-invalid={!!errors.nome} data-testid="input-nome" />
            <FieldError message={errors.nome?.message} />
          </div>

          <div>
            <Label htmlFor="user-email">E-mail</Label>
            <Input id="user-email" type="email" {...register('email')} aria-invalid={!!errors.email} data-testid="input-email" />
            <FieldError message={errors.email?.message} />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="user-role">Perfil</Label>
              <select id="user-role" {...register('role')} className={selectClass} data-testid="input-role">
                <option value="">Selecione</option>
                {roles.map((role) => (
                  <option key={role} value={role}>
                    {roleLabels[role]}
                  </option>
                ))}
              </select>
              <FieldError message={errors.role?.message} />
            </div>

            <div>
              <Label htmlFor="user-ativo">Situação</Label>
              <Controller
                name="ativo"
                control={control}
                render={({ field }) => (
                  <select
                    id="user-ativo"
                    disabled={Boolean(user)}
                    value={field.value ? 'true' : 'false'}
                    onChange={(event) => field.onChange(event.target.value === 'true')}
                    onBlur={field.onBlur}
                    className={selectClass}
                    data-testid="input-ativo"
                  >
                    <option value="true">Ativo</option>
                    <option value="false">Inativo</option>
                  </select>
                )}
              />
              <FieldError message={errors.ativo?.message} />
            </div>
          </div>

          {user && (
            <p className="-mt-2 text-xs text-slate-500">
              Para alterar a situação, use a ação de ativar/desativar na lista, informando o motivo.
            </p>
          )}

          <div>
            <Label htmlFor="user-funcao">Função</Label>
            <Input id="user-funcao" {...register('funcao')} aria-invalid={!!errors.funcao} data-testid="input-funcao" />
            <FieldError message={errors.funcao?.message} />
          </div>

          {!user && (
            <div>
              <Label htmlFor="user-password">Senha</Label>
              <Input
                id="user-password"
                type="password"
                autoComplete="new-password"
                {...register('password')}
                aria-invalid={!!errors.password}
                data-testid="input-password"
              />
              <FieldError message={errors.password?.message} />
            </div>
          )}
        </form>

        <DialogFooter className="gap-2 pt-4">
          <Button variant="outline" type="button" onClick={() => onOpenChange(false)} data-testid="btn-cancelar-usuario">
            Cancelar
          </Button>
          <Button type="submit" form="user-form" disabled={carregando} data-testid="btn-salvar-usuario">
            <Save className="mr-2 h-4 w-4" /> {carregando ? 'Salvando...' : 'Salvar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
