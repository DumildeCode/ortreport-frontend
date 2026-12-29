export interface Blancete {
  readonly id: number;
  readonly idCompany: number;
  readonly idBlancetesType: number;
  readonly idState: number;
  readonly stateLabel: string | null;
  readonly generatedBy: string | null;
  readonly createdAt: string;
  readonly lines: readonly BlanceteLine[];
}

export interface BlanceteLine {
  readonly id: number;
  readonly accountCode: string;
  readonly accountDescription: string;
  readonly openingDebitBalance: number;
  readonly openingCreditBalance: number;
  readonly periodDebit: number;
  readonly periodCredit: number;
  readonly accumulatedDebitBalance: number;
  readonly accumulatedCreditBalance: number;
  readonly finalBalanceDue: number;
  readonly finalCreditBalance: number;
}

export interface BlancetesType {
  readonly id: number;
  readonly name: string;
  readonly description: string | null;
  readonly status: number;
  readonly createdAt: string;
  readonly updatedAt: string | null;
  readonly days?: number | null;
  readonly startDate?: string | null;
  readonly endDate?: string | null;
  readonly idExercicie?: number | null;
  readonly createdBy?: string | null;
  readonly updatedBy?: string | null;
  readonly idUser?: number | null;
}

export interface CreateBlancetesTypeRequest {
  readonly name: string;
  readonly description?: string;
  readonly days?: number;
  readonly startDate?: string;
  readonly endDate?: string;
  readonly idExercicie?: number;
  readonly idUser?: number;
}

export interface UpdateBlancetesTypeRequest {
  readonly name?: string;
  readonly description?: string;
  readonly days?: number;
  readonly startDate?: string;
  readonly endDate?: string;
  readonly updatedBy?: string;
}

export interface GenerateBlanceteRequest {
  readonly idBlancetesType: number;
}

export interface GenerateBlanceteResponse {
  readonly jobId: string;
  readonly status: string;
  readonly message?: string;
  readonly link?: string;
}

export interface BlanceteEquilibrium {
  readonly balanced: boolean;
  readonly totalAccumulatedDebit: number;
  readonly totalAccumulatedCredit: number;
  readonly difference: number;
  readonly lineCount: number;
}

export function isBlanceteDefinitive(stateLabel: string | null, idState: number): boolean {
  if (stateLabel) return stateLabel.toUpperCase().includes('DEFINITIVE');
  return idState === 2;
}
