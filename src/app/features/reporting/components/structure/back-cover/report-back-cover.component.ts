import { Component, Input } from '@angular/core';
import type { ReportBrandProfile, ReportMetadata } from '../../../engine/models/report-document.model';

@Component({
  selector: 'app-report-back-cover',
  standalone: true,
  template: `
    <div style="height:100%; display:flex; flex-direction:column; justify-content:center; align-items:center; text-align:center; padding:40px; background:#0f2942; color:white">
      <div style="font-size:14px; font-weight:800; letter-spacing:2px">ORTReport</div>
      <div style="font-size:12px; margin-top:12px; font-weight:600">{{ brand.companyName }}</div>
      <div style="font-size:10px; opacity:.7; margin-top:4px">{{ metadata.periodLabel }} — {{ metadata.exercise }}</div>
      <div style="font-size:9px; opacity:.5; margin-top:24px">www.ortreport.ao · Gerado por ORTReport em {{ metadata.generatedAt.slice(0,19) }}</div>
      @if (brand.footerText) { <div style="font-size:8px; opacity:.4; margin-top:8px">{{ brand.footerText }}</div> }
    </div>
  `,
})
export class ReportBackCoverComponent {
  @Input({ required: true }) brand!: ReportBrandProfile;
  @Input({ required: true }) metadata!: ReportMetadata;
}
