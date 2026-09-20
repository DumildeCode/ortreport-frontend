
export type BillingCycle = 'MONTHLY' | 'QUARTERLY' | 'SEMIANNUAL' | 'ANNUAL';
export interface BillingCycleConfig {
  readonly cycle: BillingCycle;
  readonly label: string;
  readonly months: number;
}
export const BILLING_CYCLES: readonly BillingCycleConfig[] = [
  { cycle: 'MONTHLY', label: 'Mensal', months: 1 },
  { cycle: 'QUARTERLY', label: 'Trimestral', months: 3 },
  { cycle: 'SEMIANNUAL', label: 'Semestral', months: 6 },
  { cycle: 'ANNUAL', label: 'Anual', months: 12 },
] as const;
