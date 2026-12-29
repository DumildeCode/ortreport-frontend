﻿import { Component, EventEmitter, Input, Output } from '@angular/core';
import type { Release } from '../../models/release.model';
import type { Diary } from '../../models/diary.model';

@Component({
  selector: 'app-release-table',
  standalone: true,
  template: `
    @if (releases.length === 0) {
      <div style="text-align:center; padding:18px">
        @if (hasFilters) {
          <p class="mini">Nenhum movimento corresponde aos filtros.</p>
          <button class="btn sm" type="button" (click)="clearFilters.emit()">Limpar filtros</button>
        } @else {
          <p class="mini">Nenhum movimento encontrado.</p>
          <button class="btn sm primary" type="button" (click)="create.emit()">Novo Movimento</button>
        }
      </div>
    } @else {
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Nº</th>
              <th>Data</th>
              <th>Descrição</th>
              <th>Documento</th>
              <th>Diário</th>
              <th style="text-align:right">Débito</th>
              <th style="text-align:right">Crédito</th>
              <th>Estado</th>
              <th>Criado por</th>
            </tr>
          </thead>
          <tbody>
            @for (r of releases; track r.id) {
              <tr class="clickable" (click)="selected.emit(r)">
                <td><b>{{ r.number }}</b></td>
                <td>{{ r.documentDate }}</td>
                <td style="max-width:260px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis" [title]="r.description ?? ''">{{ r.description ?? '—' }}</td>
                <td>{{ r.documentNumber ?? '—' }}</td>
                <td>{{ diaryName(r.idDiary) }}</td>
                <td style="text-align:right">{{ fmt(r.totalDebit) }}</td>
                <td style="text-align:right">{{ fmt(r.totalCredit) }}</td>
                <td><span class="badge" [class]="badge(r.status)">{{ label(r.status) }}</span></td>
                <td>{{ r.createdBy ?? '—' }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
})
export class ReleaseTableComponent {
  @Input({ required: true }) releases: readonly Release[] = [];
  @Input() diaries: readonly Diary[] = [];
  @Input() hasFilters = false;
  @Output() selected = new EventEmitter<Release>();
  @Output() create = new EventEmitter<void>();
  @Output() clearFilters = new EventEmitter<void>();

  diaryName(id: number): string {
    return this.diaries.find((d) => d.id === id)?.name ?? String(id);
  }

  label(code: number): string {
    if (code === 1) return 'CONFIRMADO';
    if (code === 2) return 'CANCELADO';
    if (code === 3) return 'ANULADO';
    return 'RASCUNHO';
  }

  badge(code: number): string {
    if (code === 1) return 'green';
    if (code === 0) return 'amber';
    if (code === 3) return 'red';
    return 'gray';
  }

  fmt(v: number | string): string {
    const n = typeof v === 'string' ? Number(v) : v;
    if (!Number.isFinite(n)) return String(v);
    return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n) + ' Kz';
  }
}
