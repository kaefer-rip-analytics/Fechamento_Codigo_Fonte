import type {
  Approval,
  ApprovalApprover,
  DecisionStatus,
} from '../types/approval'
import { approversMock, orcamentista2Mock, orcamentistaMock } from './approvers.mock'

// MOCK: substituir pelas consultas de aprovação na API.
// IDs fictícios: não enviar ao backend real.

// Mesma regra de ApprovalService.ReceberOrcamentoAsync (OrexApp).
export function minimoAprovadores(tipoValor: string, valorTotal: number) {
  if (tipoValor.trim().toLowerCase() === 'budget') {
    if (valorTotal < 10_000_000) return 1
    if (valorTotal < 80_000_000) return 2
    return 3
  }

  if (valorTotal < 40_000_000) return 3
  if (valorTotal < 80_000_000) return 4
  return 5
}

function aprovadores(
  quantidade: number,
  decisoes: DecisionStatus[] = [],
  comentarios: Record<number, string> = {},
): ApprovalApprover[] {
  return approversMock
    .slice(0, quantidade)
    .map((item, index) => {
      const decisao = decisoes[index] ?? 'PENDENTE'
      return {
        ...item,
        decisao,
        comentario: comentarios[index],
        dataDecisao: decisao === 'PENDENTE' ? undefined : '2026-12-04T14:00:00Z',
      }
    })
}

type Seed = Omit<Approval, 'quantidadeMinimaAprovadores' | 'orcamentistaId' |
  'mod' | 'moi' | 'filial' | 'modalidade' | 'tipoDuracao' | 'comparativo' |
  'premissas' | 'observacoes' | 'dataCriacao' | 'dataEntrega' | 'aprovadores' |
  'versaoStatus'> & Partial<Approval>

function criar(seed: Seed): Approval {
  return {
    orcamentistaId: orcamentistaMock.id,
    filial: 'Indaiatuba',
    modalidade: 'Preço Global',
    tipoDuracao: 'DIAS',
    mod: 20,
    moi: 5,
    comparativo: '',
    premissas: 'Área liberada pelo cliente.',
    observacoes: '',
    dataCriacao: '2026-12-01T12:00:00Z',
    dataEntrega: '2026-12-20T15:00:00Z',
    aprovadores: [],
    ...seed,
    quantidadeMinimaAprovadores: minimoAprovadores(seed.tipoValor, seed.valorTotal),
    versaoStatus: seed.versaoStatus ?? (
      seed.status === 'NAO_ENVIADO'
        ? 'EM_PREPARACAO'
        : seed.status === 'AGUARDANDO_APROVACAO'
          ? 'ENVIADA'
          : seed.status === 'APROVADO'
            ? 'APROVADA'
            : 'REJEITADA'
    ),
  }
}

export const approvalsMock: Approval[] = [
  // Não enviados
  criar({
    id: 1, numero: '1', codigoProposta: 'PROP-001', revisao: 0,
    versaoId: 1, versaoNumero: 1, status: 'NAO_ENVIADO',
    titulo: 'Substituição de refratário', cliente: 'Cliente demonstrativo A',
    valorTotal: 6_743_653.01, receitaLiquida: 5_800_000, tipoValor: 'Budget',
    prazo: 27, mod: 22, moi: 6,
    escopo: 'Substituição de refratário com mão de obra e materiais.',
  }),
  criar({
    id: 2, numero: '2', codigoProposta: 'PROP-002', revisao: 1,
    versaoId: 2, versaoNumero: 1, status: 'NAO_ENVIADO',
    orcamentistaId: orcamentista2Mock.id,
    titulo: 'Isolamento térmico de tubulações', cliente: 'Cliente demonstrativo B',
    filial: 'Macaé', valorTotal: 32_500_000, receitaLiquida: 27_900_000,
    tipoValor: 'Firme', prazo: 8, tipoDuracao: 'MESES', mod: 85, moi: 14,
    modalidade: 'Preço Unitário',
    escopo: 'Isolamento térmico a quente e a frio em unidades de processo.',
    comparativo: 'Revisão 0 com 10% menos metragem.',
  }),
  criar({
    id: 3, numero: '3', codigoProposta: 'PROP-003', revisao: 0,
    versaoId: 4, versaoNumero: 2, status: 'NAO_ENVIADO',
    titulo: 'Pintura industrial de tanques', cliente: 'Cliente demonstrativo C',
    valorTotal: 12_480_000, receitaLiquida: 10_600_000, tipoValor: 'Budget',
    prazo: 120, mod: 40, moi: 8,
    escopo: 'Tratamento de superfície e pintura de 6 tanques.',
    // Versão 2: herdados da versão 1, rejeitada.
    comparativo: 'Versão 1 rejeitada por margem; preço revisado.',
    premissas: 'Acesso por andaime fornecido pelo cliente.',
    observacoes: 'Reenvio após ajuste de margem.',
  }),

  // Aguardando aprovação
  criar({
    id: 4, numero: '4', codigoProposta: 'PROP-004', revisao: 0,
    versaoId: 5, versaoNumero: 1, status: 'AGUARDANDO_APROVACAO',
    titulo: 'Troca de correia transportadora', cliente: 'Cliente demonstrativo D',
    valorTotal: 748_000, receitaLiquida: 640_000, tipoValor: 'Budget',
    prazo: 15, mod: 10, moi: 2,
    escopo: 'Troca de correia com parada programada.',
    dataEnvio: '2026-12-02T12:00:00Z',
    aprovadores: aprovadores(2, ['APROVADO']),
  }),
  criar({
    id: 5, numero: '5', codigoProposta: 'PROP-005', revisao: 2,
    versaoId: 6, versaoNumero: 1, status: 'AGUARDANDO_APROVACAO',
    orcamentistaId: orcamentista2Mock.id,
    titulo: 'Manutenção de parada geral', cliente: 'Cliente demonstrativo E',
    filial: 'Cubatão', valorTotal: 45_000_000, receitaLiquida: 38_200_000,
    tipoValor: 'Firme', prazo: 3, tipoDuracao: 'MESES', mod: 210, moi: 30,
    escopo: 'Isolamento, andaimes e pintura na parada geral.',
    dataEnvio: '2026-12-05T12:00:00Z',
    aprovadores: aprovadores(4, ['APROVADO', 'APROVADO']),
  }),

  // Aprovados
  criar({
    id: 6, numero: '6', codigoProposta: 'PROP-006', revisao: 0,
    versaoId: 7, versaoNumero: 1, status: 'APROVADO',
    titulo: 'Fornecimento de peças sobressalentes', cliente: 'Cliente demonstrativo F',
    valorTotal: 4_830_000, receitaLiquida: 4_200_000, tipoValor: 'Budget',
    prazo: 60, mod: 6, moi: 2, modalidade: 'Fornecimento',
    escopo: 'Fornecimento de peças sobressalentes de refratário.',
    dataEnvio: '2026-12-02T12:00:00Z', dataEncerramento: '2026-12-04T14:00:00Z',
    aprovadores: aprovadores(2, ['APROVADO', 'APROVADO']),
  }),
  criar({
    id: 7, numero: '7', codigoProposta: 'PROP-007', revisao: 1,
    versaoId: 8, versaoNumero: 1, status: 'APROVADO',
    orcamentistaId: orcamentista2Mock.id,
    titulo: 'Contrato de manutenção plurianual', cliente: 'Cliente demonstrativo G',
    valorTotal: 95_000_000, receitaLiquida: 80_500_000, tipoValor: 'Firme',
    prazo: 36, tipoDuracao: 'MESES', mod: 320, moi: 45,
    escopo: 'Manutenção contínua de isolamento e acesso.',
    dataEnvio: '2026-12-01T15:00:00Z', dataEncerramento: '2026-12-04T14:00:00Z',
    aprovadores: aprovadores(5, Array(5).fill('APROVADO')),
  }),

  // Rejeitados
  criar({
    id: 8, numero: '8', codigoProposta: 'PROP-008', revisao: 0,
    versaoId: 9, versaoNumero: 1, status: 'REJEITADO',
    titulo: 'Nova planta de utilidades', cliente: 'Cliente demonstrativo H',
    valorTotal: 54_300_000, receitaLiquida: 45_000_000, tipoValor: 'Budget',
    prazo: 10, tipoDuracao: 'MESES', mod: 150, moi: 25,
    escopo: 'Montagem de isolamento na nova planta de utilidades.',
    dataEnvio: '2026-12-02T12:00:00Z', dataEncerramento: '2026-12-04T14:00:00Z',
    aprovadores: aprovadores(
      2,
      ['APROVADO', 'REJEITADO'],
      { 1: 'Margem abaixo do mínimo aceitável.' },
    ),
  }),
]
