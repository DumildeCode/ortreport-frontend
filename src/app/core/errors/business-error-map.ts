import { BusinessErrorCode } from './api-error.types';

export interface BusinessErrorEntry {
  readonly message: string;
  readonly action?: string;
  readonly severity: 'error' | 'warning' | 'info';
}

export const BUSINESS_ERROR_MAP: Readonly<Record<BusinessErrorCode, BusinessErrorEntry>> = {
  EXERCISE_CLOSED: {
    message: 'O exercício contabilístico está encerrado e não aceita novos lançamentos.',
    action: 'Reabra o exercício ou seleccione outro período.',
    severity: 'error',
  },
  RELEASES_DISABLED: {
    message: 'O exercício não permite lançamentos.',
    action: 'Active os lançamentos nas configurações do exercício.',
    severity: 'error',
  },
  UNBALANCED_ENTRY: {
    message: 'O lançamento está desequilibrado. Débitos e créditos devem ser iguais.',
    severity: 'error',
  },
  INSUFFICIENT_LINES: {
    message: 'O lançamento deve ter pelo menos 2 linhas.',
    severity: 'error',
  },
  INVALID_ACCOUNTS: {
    message: 'Existem contas inválidas ou inactivas no lançamento.',
    action: 'Verifique o plano de contas e seleccione contas activas.',
    severity: 'error',
  },
  INVALID_STATUS: {
    message: 'O estado actual não permite esta operação.',
    severity: 'error',
  },
  DEFINITIVE_EXISTS: {
    message: 'Já existe um balancete definitivo para este período.',
    severity: 'error',
  },
  ALREADY_DEFINITIVE: {
    message: 'O balancete já está em estado definitivo e não pode ser alterado.',
    severity: 'error',
  },
  UNBALANCED_BLANCETE: {
    message: 'O balancete está desequilibrado.',
    severity: 'error',
  },
  ALREADY_CLOSED: {
    message: 'O período já está encerrado.',
    severity: 'error',
  },
  DRAFTS_PENDING: {
    message: 'Existem lançamentos pendentes que precisam de tratamento antes de fechar.',
    action: 'Resolva os rascunhos pendentes.',
    severity: 'warning',
  },
  CANNOT_ANNUL_RECTIFICATION: {
    message: 'Lançamentos de rectificação não podem ser anulados.',
    severity: 'error',
  },
  INVALID_DATE: {
    message: 'A data do documento deve estar dentro do período do exercício e não pode ser futura.',
    severity: 'error',
  },
  SYSTEM_LAUNCH_TYPE: {
    message: 'Tipos de lançamento de abertura/fecho são gerados automaticamente pelo sistema.',
    severity: 'error',
  },
  COMPANY_MISMATCH: {
    message: 'A empresa autenticada não corresponde à empresa solicitada.',
    severity: 'error',
  },
  BOTH_DEBIT_CREDIT: {
    message: 'Cada linha deve ter apenas débito ou crédito, não ambos.',
    severity: 'error',
  },
  EXCHANGE_RATE_REQUIRED: {
    message: 'Taxa de câmbio é obrigatória para moedas estrangeiras.',
    severity: 'error',
  },
  INVALID_ACCOUNT_LEVEL: {
    message: 'Nível de conta inválido para esta operação.',
    severity: 'error',
  },
  HAS_RECENT_MOVEMENTS: {
    message: 'Não é possível desactivar a conta: existem movimentos recentes. Confirme explicitamente.',
    severity: 'warning',
  },
  INVALID_REPORT_TYPE: {
    message: 'Tipo de relatório desconhecido.',
    severity: 'error',
  },
  INVALID_PERIOD: {
    message: 'Período inválido. Use o formato AAAA-MM ou AAAA.',
    severity: 'error',
  },
  CATEGORY_INACTIVE: {
    message: 'A categoria está inactiva.',
    severity: 'error',
  },
  DOCUMENTO_BLOQUEADO: {
    message: 'Documento bloqueado: apenas rascunhos podem ser editados.',
    severity: 'error',
  },
  SAFT_ACEITE: {
    message: 'Documento pertence a um SAF-T já aceite. Gere uma Nota de Crédito em vez disso.',
    severity: 'error',
  },
  INVALID_CHANNEL: {
    message: 'Canal inválido.',
    severity: 'error',
  },
  PHONE_EXISTS: {
    message: 'Este telefone já existe para esta empresa.',
    severity: 'error',
  },
  ALREADY_ACTIVE: {
    message: 'O utilizador já está activo.',
    severity: 'info',
  },
  ALREADY_INACTIVE: {
    message: 'O utilizador já está desactivado.',
    severity: 'info',
  },
  ALREADY_ENABLED: {
    message: '2FA já está activo.',
    severity: 'info',
  },
  ALREADY_QUALIFIED: {
    message: 'Lead já qualificada.',
    severity: 'info',
  },
  ALREADY_DISQUALIFIED: {
    message: 'Lead já desqualificada.',
    severity: 'info',
  },
  ALREADY_DELETED: {
    message: 'Documento já eliminado.',
    severity: 'info',
  },
  ALREADY_DISPOSED: {
    message: 'Activo já alienado — segunda alienação não permitida.',
    severity: 'error',
  },
  ASSET_DISPOSED: {
    message: 'Activo alienado — operação não permitida.',
    severity: 'error',
  },
  INVALID_ASSET_STATUS: {
    message: 'Estado do activo inválido para esta operação.',
    severity: 'error',
  },
  FULLY_DEPRECIATED: {
    message: 'Activo totalmente depreciado.',
    severity: 'info',
  },
  FILE_TOO_LARGE: {
    message: 'Ficheiro demasiado grande. Limite: 5MB.',
    severity: 'error',
  },
  CHALLENGE_EXPIRED: {
    message: 'Código de verificação expirou. Solicite um novo.',
    severity: 'error',
  },
  CHALLENGE_LOCKED: {
    message: 'Muitas tentativas. Tente novamente mais tarde.',
    severity: 'error',
  },
  PLAN_VALIDATION: {
    message: 'Validação do plano falhou. Verifique os módulos seleccionados.',
    severity: 'error',
  },
  CONVERSAO_INVALIDA: {
    message: 'Conversão de documento não permitida para estes tipos.',
    severity: 'error',
  },
  LOTE_INSUFICIENTE: {
    message: 'Quantidade em lote insuficiente.',
    severity: 'error',
  },
  IDEMPOTENCY_KEY_EXISTS: {
    message: 'Chave de idempotência já utilizada. Operação já processada.',
    severity: 'warning',
  },
  ACTIVATION_FAILED: {
    message: 'Falha ao activar utilizador.',
    severity: 'error',
  },
  DEACTIVATION_FAILED: {
    message: 'Falha ao desactivar utilizador.',
    severity: 'error',
  },
  PROOF_REQUIRED: {
    message: 'Transferência bancária requer comprovativo.',
    severity: 'error',
  },
} as const;

export function getBusinessErrorEntry(code: string): BusinessErrorEntry | null {
  const entry = (BUSINESS_ERROR_MAP as Record<string, BusinessErrorEntry | undefined>)[code];
  return entry ?? null;
}

export function getBusinessErrorMessage(code: string, fallbackMessage: string): string {
  const entry = getBusinessErrorEntry(code);
  return entry?.message ?? fallbackMessage;
}
