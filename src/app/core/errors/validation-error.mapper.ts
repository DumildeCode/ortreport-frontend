import { ErrorDetail } from './api-error.types';

/**
 * Converte lista de erros de validação do backend ("field: message") em detalhes tipados.
 * O backend produz erros no formato "campo: mensagem" via MethodArgumentNotValidException.
 */
export function parseValidationErrors(errors: readonly string[] | null | undefined): readonly ErrorDetail[] {
  if (!errors || errors.length === 0) return [];
  return errors
    .map((entry): ErrorDetail | null => {
      if (typeof entry !== 'string' || entry.trim().length === 0) return null;
      const colonIndex = entry.indexOf(':');
      if (colonIndex === -1) {
        return { field: '_global', message: entry.trim() };
      }
      const field = entry.slice(0, colonIndex).trim();
      const message = entry.slice(colonIndex + 1).trim();
      if (field.length === 0 || message.length === 0) {
        return { field: '_global', message: entry.trim() };
      }
      return { field, message };
    })
    .filter((d): d is ErrorDetail => d !== null);
}

/**
 * Totales field mapping: backend field name → Angular form control path.
 * Quando os nomes divergirem, centralizar aqui.
 */
export const BACKEND_FIELD_MAP: Readonly<Record<string, string>> = {
  email: 'email',
  name: 'name',
  code: 'code',
  documentDate: 'documentDate',
  description: 'description',
  password: 'password',
  newPassword: 'newPassword',
  oldPassword: 'oldPassword',
} as const;

export function mapBackendFieldToFormControl(field: string): string {
  const normalized = field.trim();
  const mapped = BACKEND_FIELD_MAP[normalized];
  return mapped ?? normalized;
}

/**
 * Traduz mensagens de validação do backend para UX em PT.
 * Mantém mensagem do backend quando já é clara, caso contrário traduz padrões conhecidos.
 */
const VALIDATION_TRANSLATIONS: Readonly<Record<string, string>> = {
  'must not be blank': 'é obrigatório.',
  'must not be null': 'é obrigatório.',
  'must not be empty': 'é obrigatório.',
  'must be a past or present date': 'deve ser uma data presente ou passada.',
  'email should be valid': 'deve ser um email válido.',
  'size must be between': 'tamanho inválido.',
};

function translateValidationMessage(message: string): string {
  const lower = message.toLowerCase();
  for (const [pattern, translation] of Object.entries(VALIDATION_TRANSLATIONS)) {
    if (lower.includes(pattern)) {
      // Se já tem nome do campo no prefix, manter campo
      return translation;
    }
  }
  return message;
}

export function humanizeFieldError(detail: ErrorDetail): ErrorDetail {
  const fieldLabel = humanizeFieldName(detail.field);
  const translated = translateValidationMessage(detail.message);
  // Se mensagem já contém tradução completa, evitar duplicar
  if (translated === detail.message) {
    return detail;
  }
  // Montar "O nome é obrigatório."
  if (detail.field === '_global') {
    return { field: detail.field, message: translated };
  }
  // Se tradução é "é obrigatório." então prefixar label
  if (translated.startsWith('é obrigatório') || translated.startsWith('deve ser')) {
    return { field: detail.field, message: `${fieldLabel} ${translated}` };
  }
  return { field: detail.field, message: `${fieldLabel}: ${translated}` };
}

function humanizeFieldName(field: string): string {
  const map: Record<string, string> = {
    email: 'O email',
    name: 'O nome',
    code: 'O código',
    documentDate: 'A data do documento',
    description: 'A descrição',
    password: 'A palavra-passe',
    nif: 'O NIF',
    fiscalYear: 'O ano fiscal',
  };
  return map[field] ?? field;
}

export function toFieldErrorRecord(details: readonly ErrorDetail[]): Readonly<Record<string, string>> {
  const record: Record<string, string> = {};
  for (const d of details) {
    const control = mapBackendFieldToFormControl(d.field);
    // Primeiro erro por campo vence (evita sobrescrever)
    if (!(control in record)) {
      record[control] = d.message;
    }
  }
  return record;
}
