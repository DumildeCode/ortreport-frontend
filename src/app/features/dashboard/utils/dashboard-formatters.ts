/**
 * Formatters reutilizáveis — locale pt-AO, Kz, percentagens, quantidades, datas Africa/Luanda.
 * Não alteram semântica dos valores.
 */

export function formatKz(value: number): string {
  return new Intl.NumberFormat('pt-AO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value) + ' Kz';
}

export function formatKzCompact(value: number): string {
  // Para cards compactos: 1.200.000 Kz
  return new Intl.NumberFormat('pt-AO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value) + ' Kz';
}

export function formatCount(value: number): string {
  return new Intl.NumberFormat('pt-AO', { maximumFractionDigits: 0 }).format(value);
}

export function formatPercent(value: number): string {
  return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(value) + '%';
}

export function formatRate(value: number): string {
  return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value) + '%';
}

export function formatDateLuanda(iso: string): string {
  try {
    const d = new Date(iso);
    return new Intl.DateTimeFormat('pt-AO', {
      timeZone: 'Africa/Luanda',
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(d);
  } catch {
    return iso;
  }
}

export function formatLastUpdated(iso: string): string {
  return `Actualizado em ${formatDateLuanda(iso)} (Africa/Luanda)`;
}
