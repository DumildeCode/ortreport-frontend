export interface ChartOfAccounts {
  readonly id: number;
  readonly name: string;
  readonly description: string | null;
  readonly status: number;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly idCompany: number;
  readonly createdBy: string | null;
  readonly updatedBy: string | null;
  readonly selected: number;
}

export interface CreateChartOfAccountsRequest {
  readonly name: string;
  readonly description?: string;
  readonly idCompany?: number;
}

export interface UpdateChartOfAccountsRequest {
  readonly name?: string;
  readonly description?: string;
  readonly selected?: number;
}
