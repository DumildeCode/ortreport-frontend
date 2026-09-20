import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-page-header',
  standalone: true,
  template: `
    <div class="crumb">
      <i class="fa-solid fa-house"></i> {{ moduleLabel }}
      <i class="fa-solid fa-chevron-right"></i>
      <b>{{ title }}</b>
    </div>
    <div class="page-head">
      <div>
        <h1>{{ title }}</h1>
        @if (description) {
          <p>{{ description }}</p>
        }
      </div>
      <div class="head-actions"><ng-content /></div>
    </div>
  `,
})
export class PageHeaderComponent {
  @Input({ required: true }) title!: string;
  @Input({ required: true }) moduleLabel!: string;
  @Input() description?: string;
}
