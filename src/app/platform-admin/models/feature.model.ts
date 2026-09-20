export interface Feature {
  readonly id: string;
  readonly moduleId: string;
  readonly name: string;
  readonly enabled: boolean;
  readonly limit?: number | null;
  readonly quota?: string | null;
}

export interface FeatureMatrixRow {
  readonly featureId: string;
  readonly featureName: string;
  readonly moduleId: string;
  readonly availability: Record<string, boolean>;
}
