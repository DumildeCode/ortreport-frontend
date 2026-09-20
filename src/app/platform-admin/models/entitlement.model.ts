
import { PlatformModule } from './module.model';
import { Feature } from './feature.model';
export interface Entitlement {
  readonly moduleId: string;
  readonly enabled: boolean;
  readonly core: boolean;
  readonly features: readonly Feature[];
}
export function buildEntitlements(allModules: readonly PlatformModule[], enabledIds: readonly string[], allFeatures: readonly Feature[]): readonly Entitlement[] {
  return allModules.map((m) => ({
    moduleId: m.id,
    enabled: m.core || enabledIds.includes(m.id),
    core: m.core,
    features: allFeatures.filter((f) => f.moduleId === m.id),
  }));
}
