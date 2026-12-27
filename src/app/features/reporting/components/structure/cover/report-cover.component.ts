import { Component, Input } from '@angular/core';
import type { ReportBrandProfile, ReportMetadata } from '../../../engine/models/report-document.model';

@Component({
  selector: 'app-report-cover',
  standalone: true,
  template: `
    <div style="height:100%; display:flex; flex-direction:column; justify-content:space-between; padding:40px 32px; background: linear-gradient(135deg, {{ brand.primaryColor }}, {{ brand.secondaryColor }}); color:white; text-align:center">
      <div>
        @if (brand.logo) { <img [src]="brand.logo" alt="logo" style="height:36px; margin-bottom:16px; filter: brightness(0) invert(1)" /> }
        <div style="font-size:10px; letter-spacing:3px; opacity:.8; text-transform:uppercase">{{ brand.companyName }}</div>
        <h1 style="font-size:28px; font-weight:900; margin:20px 0 8px; letter-spacing:-0.5px">{{ title }}</h1>
        @if (subtitle) { <h2 style="font-size:14px; font-weight:600; opacity:.9">{{ subtitle }}</h2> }
        <div style="margin-top:16px; font-size:11px; opacity:.85">{{ metadata.periodLabel }} · {{ metadata.exercise }}</div>
        <div style="font-size:9px; opacity:.6; margin-top:4px">Gerado em {{ metadata.generatedAt.slice(0,19) }}</div>
      </div>
      <div style="font-size:9px; opacity:.6">{{ brand.footerText }}</div>
    </div>
  `,
})
export class ReportCoverComponent {
  @Input({ required: true }) brand!: ReportBrandProfile;
  @Input({ required: true }) metadata!: ReportMetadata;
  @Input({ required: true }) title!: string;
  @Input() subtitle?: string;
}
