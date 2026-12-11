import { api } from '../../services/api'
import type { User } from '../types/user'
import type { UpdateUserRequest,  CreateUserRequest } from '../types/userRequest'
import { getAuthenticatedUser } from '../../MantainAuth/services/AuthService'
import { getMockUsers, getMockUser, saveMockUser, mockAdminId } from '../mocks/users.mock'

export interface UserFilters {
  nome?: string
  email?: string
  role?: string
  ativo?: boolean | ''
}

const useMocks = import.meta.env.VITE_USE_APPROVAL_MOCKS === 'true'

function validateMockAdmin(): void {
  const usuario = getAuthenticatedUser()

  if (!useMocks || !usuario?.roles.includes('ADMIN')) {
    throw new Error('Somente Administrador pode gerenciar usuários.')
  }

  // Representação de teste do administrador autenticado.
  // Não substitui a autorização real do backend.
  const admin = getMockUser(mockAdminId)

  if (!admin?.ativo || !admin.roles.includes('ADMIN')) {
    throw new Error('Administrador mock sem acesso.')
  }
}

function validateAdminProtection(
  user: User,
  novoPerfil: string,
  novoStatus: boolean,
): void {
  const perdeAdministracao = !novoStatus || novoPerfil !== 'ADMIN'

  if (user.id === mockAdminId && perdeAdministracao) {
    throw new Error(
      'Você não pode desativar sua conta nem retirar seu perfil de Administrador.',
    )
  }

  if (
    user.ativo &&
    user.roles.includes('ADMIN') &&
    perdeAdministracao &&
    !getMockUsers().some(other =>
      other.id !== user.id &&
      other.ativo &&
      other.roles.includes('ADMIN'),
    )
  ) {
    throw new Error('Não é permitido remover o último Administrador ativo.')
  }
}

export async function listUsers(
  filtros: UserFilters = {},
): Promise<User[]> {
  if (useMocks) {
    validateMockAdmin()

    const nome = filtros.nome?.trim().toLocaleLowerCase('pt-BR') ?? ''
    const email = filtros.email?.trim().toLocaleLowerCase('pt-BR') ?? ''

    return getMockUsers().filter(user =>
      (!nome || user.nome.toLocaleLowerCase('pt-BR').includes(nome)) &&
      (!email || user.email.toLocaleLowerCase('pt-BR').includes(email)) &&
      (!filtros.role || user.roles.includes(filtros.role)) &&
      (typeof filtros.ativo !== 'boolean' || user.ativo === filtros.ativo),
    )
  }

  // REAL: implementação existente.
  const response = await api.get<User[]>('/User', {
    params: filtros,
  })

  return response.data
}

export async function createUsers(
  request: CreateUserRequest,
): Promise<User> {
  if (useMocks) {
    validateMockAdmin()

    throw new Error(
      'Inclusão manual indisponível no mock. Edite os usuários existentes.',
    )
  }

  // REAL: implementação existente.
  const response = await api.post<User>('/User', request)

  return response.data
}

export async function updateUsers(
  id: string,
  request: UpdateUserRequest,
): Promise<User> {
  if (useMocks) {
    validateMockAdmin()

    const user = getMockUser(id)

    if (!user) throw new Error('Usuário mock não encontrado.')

    if (request.ativo !== user.ativo) {
      throw new Error(
        'Altere a situação pela operação de status, informando o motivo.',
      )
    }

    const nome = request.nome.trim()
    const email = request.email.trim()
    const funcao = request.funcao.trim()

    if (
      !nome ||
      nome.length > 100 ||
      !funcao ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      throw new Error('Informe nome, e-mail e função válidos.')
    }

    if (getMockUsers().some(other =>
      other.id !== id &&
      other.email.toLowerCase() === email.toLowerCase(),
    )) {
      throw new Error('E-mail já utilizado por outro usuário.')
    }

    validateAdminProtection(user, request.role, user.ativo)

    const atualizado: User = {
      ...user,
      nome,
      email,
      funcao,
      roles: [request.role],
    }

    // saveMockUser também valida que existe exatamente um perfil válido.
    saveMockUser(atualizado)

    return getMockUser(id)!
  }

  // REAL: implementação existente.
  const response = await api.put<User>(
    `/User/${id}`,
    request,
  )

  return response.data
}

export async function changeUserStatus(
  id: string,
  novoStatus: boolean,
  motivo: string,
): Promise<void> {
  if (useMocks) {
    validateMockAdmin()

    const user = getMockUser(id)

    if (!user) throw new Error('Usuário mock não encontrado.')

    const motivoTratado = motivo.trim()

    if (!motivoTratado || motivoTratado.length > 500) {
      throw new Error('Informe um motivo com até 500 caracteres.')
    }

    if (user.ativo === novoStatus) {
      throw new Error('O usuário já possui essa situação.')
    }

    validateAdminProtection(user, user.roles[0], novoStatus)

    saveMockUser({
      ...user,
      ativo: novoStatus,
    })

    return
  }

  // REAL: implementação existente.
  await api.patch(`/User/${id}/status`, {
    novoStatus,
    motivo,
  })
}