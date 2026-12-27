export interface Exercise {
  readonly id: number;
  readonly name: string;
  readonly description: string | null;
  readonly status: string;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly idCompany: number;
  readonly code: string | null;
  readonly startDate: string;
  readonly endDate: string;
  readonly closingDate: string | null;
  readonly createdBy: string | null;
  readonly updatedBy: string | null;
  readonly fiscalYear: number;
  readonly selected: number;
  readonly allowsReleases: number;
  readonly isActive: number;
  readonly idUser: number;
}

export interface CreateExerciseRequest {
  readonly name: string;
  readonly description?: string;
  readonly code?: string;
  readonly startDate: string; // ISO LocalDate YYYY-MM-DD
  readonly endDate: string;
  readonly fiscalYear: number;
}

export interface UpdateExerciseRequest {
  readonly name?: string;
  readonly description?: string;
  readonly code?: string;
  readonly startDate?: string;
  readonly endDate?: string;
  readonly fiscalYear?: number;
  readonly allowsReleases?: number;
  readonly isActive?: number;
}

export function isExerciseOpen(exercise: Exercise): boolean {
  const s = exercise.status.toUpperCase();
  return s === 'OPEN' || s === 'ABERTO' || s === 'ABERTO' || exercise.allowsReleases === 1;
}

export function exerciseStatusLabel(exercise: Exercise): 'ABERTO' | 'FECHADO' | 'ARQUIVADO' {
  const s = exercise.status.toUpperCase();
  if (s === 'CLOSED' || s === 'FECHADO') return 'FECHADO';
  if (s === 'DELETED') return 'ARQUIVADO';
  return 'ABERTO';
}
