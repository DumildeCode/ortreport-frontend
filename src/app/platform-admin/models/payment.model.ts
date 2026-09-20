import { PaymentMethodType } from './payment-method.model';

export type PaymentStatus = 'PENDING' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED';
export type ReviewStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface Payment {
  readonly paymentRef: string;
  readonly subscriptionRef: string;
  readonly amount: number;
  readonly currency: 'AOA';
  readonly method: PaymentMethodType;
  readonly status: PaymentStatus;
  readonly reviewStatus: ReviewStatus;
  readonly createdAt: string;
  readonly proofHash?: string | null;
  readonly proofSize?: number | null;
  readonly proofUploadedAt?: string | null;
}

export interface PaymentQuery {
  readonly method?: PaymentMethodType;
  readonly status?: PaymentStatus;
  readonly search?: string;
  readonly page?: number;
  readonly pageSize?: number;
}
