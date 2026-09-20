import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'ortCurrency', standalone: true })
export class CurrencyPipe implements PipeTransform {
  transform(value: number | null | undefined, currency = 'AOA'): string {
    if (value === null || value === undefined) return '—';
    return new Intl.NumberFormat('pt-AO', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
    }).format(value);
  }
}

@Pipe({ name: 'ortKz', standalone: true })
export class KzPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    if (value === null || value === undefined) return '—';
    return new Intl.NumberFormat('pt-PT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value) + ' Kz';
  }
}

@Pipe({ name: 'ortDate', standalone: true })
export class DatePipe implements PipeTransform {
  transform(value: string | Date | null | undefined): string {
    if (!value) return '—';
    const d = typeof value === 'string' ? new Date(value) : value;
    if (Number.isNaN(d.getTime())) return String(value);
    return new Intl.DateTimeFormat('pt-AO', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(d);
  }
}
