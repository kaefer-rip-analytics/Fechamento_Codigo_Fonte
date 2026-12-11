import { api } from '../../services/api'
import type { User } from '../types/user'
import type { UpdateUserRequest, CreateUserRequest } from '../types/userRequest'

export interface UserFilters {
  nome?: string
  email?: string
  role?: string
  ativo?: boolean | ''
}

export async function listUsers(
  filtros: UserFilters = {},
): Promise<User[]> {
  const response = await api.get<User[]>('/User')

  // Filtragem local: o endpoint atual retorna todos os usuários.
  const nome = filtros.nome?.trim().toLocaleLowerCase('pt-BR') ?? ''
  const email = filtros.email?.trim().toLocaleLowerCase('pt-BR') ?? ''

  return response.data.filter(user =>
    (!nome || user.nome.toLocaleLowerCase('pt-BR').includes(nome)) &&
    (!email || user.email.toLocaleLowerCase('pt-BR').includes(email)) &&
    (!filtros.role || user.roles.includes(filtros.role)) &&
    (typeof filtros.ativo !== 'boolean' || user.ativo === filtros.ativo),
  )
}

export async function createUsers(
  request: CreateUserRequest,
): Promise<User> {
  const response = await api.post<User>('/User', request)

  return response.data
}

export async function updateUsers(
  id: string,
  request: UpdateUserRequest,
): Promise<User> {
  const response = await api.put<User>(`/User/${id}`, request)

  return response.data
}

export async function changeUserStatus(
  id: string,
  novoStatus: boolean,
  motivo: string,
): Promise<void> {
  await api.patch(`/User/${id}/status`, {
    novoStatus,
    motivo,
  })
}