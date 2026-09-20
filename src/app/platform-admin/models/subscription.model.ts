import { BillingCycle, PlanId } from './plan.model';

export type SubscriptionStatus = 'ACTIVE' | 'PENDING' | 'BLOCKED' | 'EXPIRED' | 'CANCELLED';
export type PaymentStatus = 'PENDING' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'PAID';

export interface Subscription {
  readonly subscriptionRef: string;
  readonly tenantRef: string;
  readonly planId: PlanId;
  readonly planVersion: number;
  readonly billingCycle: BillingCycle;
  readonly amount: number;
  readonly currency: 'AOA';
  readonly status: SubscriptionStatus;
  readonly startDate: string;
  readonly expirationDate: string;
  readonly moduleIds: readonly string[];
  readonly featureIds: readonly string[];
  readonly paymentStatus: PaymentStatus;
  readonly blocked: boolean;
}

export interface SubscriptionQuery {
  readonly planId?: PlanId;
  readonly status?: SubscriptionStatus;
  readonly cycle?: BillingCycle;
  readonly paymentStatus?: PaymentStatus;
  readonly blocked?: boolean;
  readonly search?: string;
  readonly page?: number;
  readonly pageSize?: number;
}
