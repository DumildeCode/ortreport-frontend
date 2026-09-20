import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';
import { Plan } from '../models/plan.model';
import { PlatformModule } from '../models/module.model';
import { Feature } from '../models/feature.model';
import { PaymentMethod } from '../models/payment-method.model';
import { Subscription } from '../models/subscription.model';
import { Payment } from '../models/payment.model';
import { AuditLog } from '../models/audit-log.model';
import { PagedResponse } from '../../core/models/pagination.model';

const MOCK_PLANS: readonly Plan[] = [
  {
    id: 'FREE',
    version: 1,
    status: 'ACTIVE',
    moduleIds: ['REPORTING'],
    featureIds: ['CHAT'],
    prices: [{ cycle: 'MONTHLY', calculatedBasePrice: 100000, commercialPrice: 0, currency: 'AOA' }],
    reportingIncluded: true,
  },
  {
    id: 'BASE',
    version: 3,
    status: 'ACTIVE',
    moduleIds: ['REPORTING', 'INVOICING', 'CRM'],
    featureIds: ['CHAT', 'BASIC_INVOICING', 'CRM_BASIC'],
    prices: [
      { cycle: 'MONTHLY', calculatedBasePrice: 200000, commercialPrice: 199900, currency: 'AOA' },
      { cycle: 'QUARTERLY', calculatedBasePrice: 600000, commercialPrice: 589900, currency: 'AOA' },
      { cycle: 'SEMIANNUAL', calculatedBasePrice: 1200000, commercialPrice: 1149900, currency: 'AOA' },
      { cycle: 'ANNUAL', calculatedBasePrice: 2400000, commercialPrice: 2199900, currency: 'AOA' },
    ],
    reportingIncluded: true,
  },
  {
    id: 'PRO',
    version: 2,
    status: 'ACTIVE',
    moduleIds: ['REPORTING', 'INVOICING', 'CRM', 'STOCK', 'ACCOUNTING'],
    featureIds: ['CHAT', 'RAG', 'ADVANCED_REPORTING', 'SAFT'],
    prices: [
      { cycle: 'MONTHLY', calculatedBasePrice: 400000, commercialPrice: 399900, currency: 'AOA' },
      { cycle: 'QUARTERLY', calculatedBasePrice: 1200000, commercialPrice: 1179900, currency: 'AOA' },
      { cycle: 'SEMIANNUAL', calculatedBasePrice: 2400000, commercialPrice: 2299900, currency: 'AOA' },
      { cycle: 'ANNUAL', calculatedBasePrice: 4800000, commercialPrice: 4399900, currency: 'AOA' },
    ],
    reportingIncluded: true,
  },
  {
    id: 'MAX',
    version: 5,
    status: 'ACTIVE',
    moduleIds: ['REPORTING', 'AI', 'ACCOUNTING', 'INVOICING', 'STOCK', 'TREASURY', 'FIXED_ASSETS', 'TAX', 'CRM', 'DOCUMENTS', 'INTEGRATION'],
    featureIds: ['CHAT', 'RAG', 'ADVANCED_TOOLS', 'SAFT', 'AUTOMATION', 'API_ACCESS'],
    prices: [
      { cycle: 'MONTHLY', calculatedBasePrice: 1100000, commercialPrice: 999900, currency: 'AOA' },
      { cycle: 'QUARTERLY', calculatedBasePrice: 3300000, commercialPrice: 2949900, currency: 'AOA' },
      { cycle: 'SEMIANNUAL', calculatedBasePrice: 6600000, commercialPrice: 5799900, currency: 'AOA' },
      { cycle: 'ANNUAL', calculatedBasePrice: 13200000, commercialPrice: 10999900, currency: 'AOA' },
    ],
    reportingIncluded: true,
  },
  {
    id: 'ENTERPRISE',
    version: 1,
    status: 'ACTIVE',
    moduleIds: [],
    featureIds: [],
    prices: [{ cycle: 'MONTHLY', calculatedBasePrice: 0, commercialPrice: 0, currency: 'AOA' }],
    reportingIncluded: true,
  },
];

const MOCK_MODULES: readonly PlatformModule[] = [
  { id: 'AI', name: 'AI', commercial: true, core: false },
  { id: 'ACCOUNTING', name: 'Accounting', commercial: true, core: false },
  { id: 'INVOICING', name: 'Invoicing', commercial: true, core: false },
  { id: 'STOCK', name: 'Stock', commercial: true, core: false },
  { id: 'TREASURY', name: 'Treasury', commercial: true, core: false },
  { id: 'FIXED_ASSETS', name: 'Fixed Assets', commercial: true, core: false },
  { id: 'TAX', name: 'Tax', commercial: true, core: false },
  { id: 'CRM', name: 'CRM', commercial: true, core: false },
  { id: 'DOCUMENTS', name: 'Documents', commercial: true, core: false },
  { id: 'INTEGRATION', name: 'Integration', commercial: true, core: false },
  { id: 'REPORTING', name: 'Reporting', commercial: false, core: true },
];

const MOCK_FEATURES: readonly Feature[] = [
  { id: 'CHAT', moduleId: 'AI', name: 'Chat', enabled: true, limit: null, quota: null },
  { id: 'RAG', moduleId: 'AI', name: 'RAG', enabled: true, limit: 1000, quota: 'queries/mo' },
  { id: 'ADVANCED_TOOLS', moduleId: 'AI', name: 'Advanced Tools', enabled: true, limit: null, quota: null },
  { id: 'BASIC_INVOICING', moduleId: 'INVOICING', name: 'Basic Invoicing', enabled: true, limit: 100, quota: 'docs/mo' },
  { id: 'SAFT', moduleId: 'INVOICING', name: 'SAF-T', enabled: false, limit: null, quota: null },
  { id: 'CRM_BASIC', moduleId: 'CRM', name: 'CRM Basic', enabled: true, limit: 50, quota: 'leads' },
];

const MOCK_PAYMENT_METHODS: readonly PaymentMethod[] = [
  { type: 'MULTICAIXA_EXPRESS', displayName: 'Multicaixa Express', enabled: true, requiresProof: false, instructions: 'Pagamento via MCX Express — confirmação automática.' },
  { type: 'REFERENCIA_EXPRESS', displayName: 'Referência Express', enabled: true, requiresProof: false, instructions: 'Referência bancária — expira em 48h.' },
  { type: 'BANK_TRANSFER', displayName: 'Transferência Bancária', enabled: true, requiresProof: true, instructions: 'IBAN AO06 0040 0000 1234 5678 101 — enviar comprovativo PDF/JPG. Revisão em 24h.' },
];

const MOCK_SUBSCRIPTIONS: readonly Subscription[] = [
  {
    subscriptionRef: 'SUB-2026-000123',
    tenantRef: 'TEN-9F3A2B',
    planId: 'PRO',
    planVersion: 2,
    billingCycle: 'ANNUAL',
    amount: 4399900,
    currency: 'AOA',
    status: 'ACTIVE',
    startDate: '2026-01-15',
    expirationDate: '2027-01-15',
    moduleIds: ['REPORTING', 'INVOICING', 'CRM', 'STOCK'],
    featureIds: ['CHAT', 'RAG'],
    paymentStatus: 'PAID',
    blocked: false,
  },
  {
    subscriptionRef: 'SUB-2026-000124',
    tenantRef: 'TEN-7C1E9D',
    planId: 'BASE',
    planVersion: 3,
    billingCycle: 'MONTHLY',
    amount: 199900,
    currency: 'AOA',
    status: 'PENDING',
    startDate: '2026-09-01',
    expirationDate: '2026-10-01',
    moduleIds: ['REPORTING', 'INVOICING'],
    featureIds: ['CHAT'],
    paymentStatus: 'PENDING',
    blocked: false,
  },
  {
    subscriptionRef: 'SUB-2026-000125',
    tenantRef: 'TEN-4B8F2A',
    planId: 'MAX',
    planVersion: 5,
    billingCycle: 'QUARTERLY',
    amount: 2949900,
    currency: 'AOA',
    status: 'BLOCKED',
    startDate: '2026-03-01',
    expirationDate: '2026-06-01',
    moduleIds: ['REPORTING', 'AI', 'ACCOUNTING', 'INVOICING', 'STOCK', 'TREASURY', 'FIXED_ASSETS', 'TAX', 'CRM', 'DOCUMENTS', 'INTEGRATION'],
    featureIds: ['CHAT', 'RAG', 'ADVANCED_TOOLS'],
    paymentStatus: 'UNDER_REVIEW',
    blocked: true,
  },
];

const MOCK_PAYMENTS: readonly Payment[] = [
  {
    paymentRef: 'PAY-2026-000456',
    subscriptionRef: 'SUB-2026-000123',
    amount: 4399900,
    currency: 'AOA',
    method: 'BANK_TRANSFER',
    status: 'UNDER_REVIEW',
    reviewStatus: 'PENDING',
    createdAt: '2026-09-18T14:22:00Z',
    proofHash: '8f3a2b19c4e0b8f1d2a3c4e5f6a7b8c9',
    proofSize: 2457600,
    proofUploadedAt: '2026-09-18T14:25:00Z',
  },
  {
    paymentRef: 'PAY-2026-000457',
    subscriptionRef: 'SUB-2026-000124',
    amount: 199900,
    currency: 'AOA',
    method: 'MULTICAIXA_EXPRESS',
    status: 'PENDING',
    reviewStatus: 'PENDING',
    createdAt: '2026-09-17T09:12:00Z',
  },
  {
    paymentRef: 'PAY-2026-000458',
    subscriptionRef: 'SUB-2026-000125',
    amount: 2949900,
    currency: 'AOA',
    method: 'BANK_TRANSFER',
    status: 'APPROVED',
    reviewStatus: 'APPROVED',
    createdAt: '2026-09-16T11:40:00Z',
    proofHash: 'a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7',
    proofSize: 1890000,
    proofUploadedAt: '2026-09-16T10:00:00Z',
  },
];

const MOCK_AUDIT: readonly AuditLog[] = [
  { id: 'LOG-9921', timestamp: '2026-09-18T14:25:00Z', adminRef: 'ADM-001', action: 'PLAN_UPDATE', resource: 'Plan:PRO v2', result: 'SUCCESS', before: { price: 399900 }, after: { price: 399900 } },
  { id: 'LOG-9920', timestamp: '2026-09-18T14:10:00Z', adminRef: 'ADM-002', action: 'SUBSCRIPTION_BLOCK', resource: 'SUB-2026-000125', result: 'SUCCESS' },
  { id: 'LOG-9919', timestamp: '2026-09-18T15:02:00Z', adminRef: 'ADM-001', action: 'PAYMENT_APPROVE', resource: 'PAY-2026-000458', result: 'SUCCESS' },
];

@Injectable({ providedIn: 'root' })
export class PlatformApiService {
  // NOTE: estes mocks simulam /api/platform-admin/** ; substituir por HttpClient real quando backend existir
  getPlans(): Observable<readonly Plan[]> {
    return of(MOCK_PLANS).pipe(delay(300));
  }

  getPlan(id: string): Observable<Plan | undefined> {
    return of(MOCK_PLANS.find((p) => p.id === id)).pipe(delay(200));
  }

  getModules(): Observable<readonly PlatformModule[]> {
    return of(MOCK_MODULES).pipe(delay(250));
  }

  getFeatures(): Observable<readonly Feature[]> {
    return of(MOCK_FEATURES).pipe(delay(250));
  }

  getPaymentMethods(): Observable<readonly PaymentMethod[]> {
    return of(MOCK_PAYMENT_METHODS).pipe(delay(250));
  }

  getSubscriptions(): Observable<PagedResponse<Subscription>> {
    return of({
      content: MOCK_SUBSCRIPTIONS,
      page: 0,
      pageSize: 20,
      totalElements: MOCK_SUBSCRIPTIONS.length,
      totalPages: 1,
    }).pipe(delay(400));
  }

  getSubscription(ref: string): Observable<Subscription | undefined> {
    return of(MOCK_SUBSCRIPTIONS.find((s) => s.subscriptionRef === ref)).pipe(delay(300));
  }

  getPayments(): Observable<PagedResponse<Payment>> {
    return of({
      content: MOCK_PAYMENTS,
      page: 0,
      pageSize: 20,
      totalElements: MOCK_PAYMENTS.length,
      totalPages: 1,
    }).pipe(delay(400));
  }

  getPayment(ref: string): Observable<Payment | undefined> {
    return of(MOCK_PAYMENTS.find((p) => p.paymentRef === ref)).pipe(delay(300));
  }

  getAuditLogs(): Observable<readonly AuditLog[]> {
    return of(MOCK_AUDIT).pipe(delay(300));
  }

  blockSubscription(ref: string): Observable<{ success: true }> {
    return of({ success: true as const }).pipe(delay(800));
  }

  unblockSubscription(ref: string): Observable<{ success: true }> {
    return of({ success: true as const }).pipe(delay(800));
  }

  approvePayment(ref: string): Observable<{ success: true }> {
    return of({ success: true as const }).pipe(delay(700));
  }

  rejectPayment(ref: string, reason: string): Observable<{ success: true }> {
    void reason;
    return of({ success: true as const }).pipe(delay(700));
  }
}
