import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { PageHeaderComponent } from '../page-header/page-header.component';
import { MODULE_NAVIGATION } from '../../../core/config/module-navigation.config';

@Component({
  selector: 'app-placeholder-page',
  standalone: true,
  imports: [PageHeaderComponent],
  template: `
    <app-page-header [title]="title" [moduleLabel]="moduleLabel" [description]="description" />
    <div class="card" style="text-align:center; padding:60px 20px">
      <i class="fa-regular fa-face-smile" style="font-size:40px; color:var(--blue-3); margin-bottom:14px; display:block"></i>
      <h3 style="font-size:16px; font-weight:700; margin-bottom:8px;">Em construção</h3>
      <p class="mini" style="max-width:480px; margin:0 auto 16px;">
        Esta funcionalidade segue o contrato do módulo <b>{{ moduleLabel }}</b> — <b>{{ title }}</b>. O backend é a fonte da verdade;
        a UI renderiza apenas dados devolvidos pela API.
      </p>
      <div class="pill-row" style="justify-content:center">
        <span class="badge blue">RBAC</span>
        <span class="badge violet">Lazy Loaded</span>
        <span class="badge gray">Type-Safe</span>
      </div>
    </div>
  `,
})
export class PlaceholderPage {
  private readonly route = inject(ActivatedRoute);
  readonly title: string = (this.route.snapshot.data['title'] as string) ?? 'Página';
  readonly description: string = (this.route.snapshot.data['description'] as string) ?? 'Módulo do ERP ORTReport';
  readonly moduleLabel: string = this.resolveModuleLabel();

  private resolveModuleLabel(): string {
    const url = this.route.snapshot.url.join('/');
    const full = '/' + this.route.snapshot.pathFromRoot.map((r) => r.url.map((s) => s.path).join('/')).join('/');
    const mod = MODULE_NAVIGATION.find((m) => full.startsWith(m.route));
    return mod?.label ?? 'ORTReport';
  }
}
