export interface LaunchType {
  readonly id: number;
  readonly name: string;
  readonly description: string | null;
  readonly status: number;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly createdBy: string | null;
  readonly updatedBy: string | null;
  readonly idUser: number;
}

export interface CreateLaunchTypeRequest {
  readonly name: string;
  readonly description?: string;
  readonly idUser?: number;
}

export interface UpdateLaunchTypeRequest {
  readonly name?: string;
  readonly description?: string;
}

export function isSystemLaunchType(id: number): boolean {
  return id === 2 || id === 3; // OPENING=2, CLOSING=3 per backend rule
}

export function launchTypeBadge(name: string): 'gray' | 'blue' | 'amber' | 'violet' {
  const n = name.toUpperCase();
  if (n.includes('OPENING')) return 'gray';
  if (n.includes('CLOSING')) return 'gray';
  if (n.includes('RECTIFICATION')) return 'violet';
  if (n.includes('ADJUSTMENT')) return 'amber';
  return 'blue';
}
