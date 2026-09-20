import { Component, Input } from '@angular/core';

export type BadgeVariant = 'green' | 'amber' | 'red' | 'blue' | 'violet' | 'gray';

@Component({
  selector: 'app-badge',
  standalone: true,
  template: `<span class="badge" [class]="badgeClass"><ng-content /></span>`,
})
export class BadgeComponent {
  @Input() variant: BadgeVariant = 'gray';

  get badgeClass(): string {
    return `badge ${this.variant}`;
  }
}
