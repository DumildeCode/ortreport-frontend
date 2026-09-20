export interface PlatformModule {
  readonly id: string;
  readonly name: string;
  readonly commercial: boolean;
  readonly core: boolean;
}

export const PLATFORM_MODULES: readonly PlatformModule[] = [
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
] as const;
