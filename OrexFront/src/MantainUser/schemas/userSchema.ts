import { z } from 'zod'

export const userSchema = z.object({
  nome: z
    .string()
    .min(3, 'Informe o nome completo')
    .max(100, 'O nome deve possuir no máximo 100 caracteres'),

  email: z
    .string()
    .email('Informe um e-mail válido'),

  role: z
    .string()
    .min(1, 'Selecione um perfil'),

  funcao: z
    .string()
    .trim()
    .min(1, 'Informe a função'),

  ativo: z.boolean(),

  password: z.string(),
})

export const createUserSchema = userSchema.extend({
  password: z
    .string()
    .min(6, 'A senha deve possuir pelo menos 6 caracteres'),
})

export type UserFormData = z.infer<typeof userSchema>