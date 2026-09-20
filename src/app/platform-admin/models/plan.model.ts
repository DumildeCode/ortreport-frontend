export type PlanId = 'FREE' | 'BASE' | 'PRO' | 'MAX' | 'ENTERPRISE';
export type PlanStatus = 'ACTIVE' | 'DRAFT' | 'ARCHIVED';
export type BillingCycle = 'MONTHLY' | 'QUARTERLY' | 'SEMIANNUAL' | 'ANNUAL';

export interface PlanPrice {
  readonly cycle: BillingCycle;
  readonly calculatedBasePrice: number;
  readonly commercialPrice: number;
  readonly currency: 'AOA';
}

export interface Plan {
  readonly id: PlanId;
  readonly version: number;
  readonly status: PlanStatus;
  readonly moduleIds: readonly string[];
  readonly featureIds: readonly string[];
  readonly prices: readonly PlanPrice[];
  readonly reportingIncluded: true;
}

export interface PlanQuery {
  readonly search?: string;
}
