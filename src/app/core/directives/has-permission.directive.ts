import { Directive, TemplateRef, ViewContainerRef, effect, inject, input } from '@angular/core';
import { Permission } from '../models/permission.model';
import { PermissionService } from '../services/permission.service';

/**
 * Diretiva estrutural para protecção de botões/acções:
 *  <button *appHasPermission="'ACCOUNTING_WRITE'">Novo lançamento</button>
 *  <button *appHasPermission="['ACCOUNTING_READ','ACCOUNTING_WRITE']; mode 'ALL'">...</button>
 */
@Directive({
  selector: '[appHasPermission]',
  standalone: true,
})
export class HasPermissionDirective {
  private readonly templateRef = inject(TemplateRef<unknown>);
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly permissions = inject(PermissionService);

  readonly appHasPermission = input<Permission | readonly Permission[] | null>(null, { alias: 'appHasPermission' });
  readonly appHasPermissionMode = input<'ANY' | 'ALL'>('ANY', { alias: 'appHasPermissionMode' });

  private hasView = false;

  constructor() {
    effect(() => {
      const required = this.appHasPermission();
      const mode = this.appHasPermissionMode();
      // Aceder ao computed permissions() para tracking de signal
      const current = this.permissions.permissions();

      let allowed = false;
      if (required === null || required === undefined) {
        allowed = true;
      } else if (typeof required === 'string') {
        allowed = current.includes(required);
      } else if (Array.isArray(required) && required.length === 0) {
        allowed = true;
      } else if (Array.isArray(required)) {
        allowed = mode === 'ALL'
          ? required.every((p) => current.includes(p))
          : required.some((p) => current.includes(p));
      }

      if (allowed && !this.hasView) {
        this.viewContainer.createEmbeddedView(this.templateRef);
        this.hasView = true;
      } else if (!allowed && this.hasView) {
        this.viewContainer.clear();
        this.hasView = false;
      }
    });
  }
}

@Directive({
  selector: '[appHasAnyPermission]',
  standalone: true,
})
export class HasAnyPermissionDirective {
  private readonly templateRef = inject(TemplateRef<unknown>);
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly permissions = inject(PermissionService);

  readonly appHasAnyPermission = input<readonly Permission[] | null>(null, { alias: 'appHasAnyPermission' });
  private hasView = false;

  constructor() {
    effect(() => {
      const required = this.appHasAnyPermission();
      const current = this.permissions.permissions();
      const allowed = required === null || required.length === 0 ? true : required.some((p) => current.includes(p));
      if (allowed && !this.hasView) {
        this.viewContainer.createEmbeddedView(this.templateRef);
        this.hasView = true;
      } else if (!allowed && this.hasView) {
        this.viewContainer.clear();
        this.hasView = false;
      }
    });
  }
}

@Directive({
  selector: '[appHasAllPermissions]',
  standalone: true,
})
export class HasAllPermissionsDirective {
  private readonly templateRef = inject(TemplateRef<unknown>);
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly permissions = inject(PermissionService);

  readonly appHasAllPermissions = input<readonly Permission[] | null>(null, { alias: 'appHasAllPermissions' });
  private hasView = false;

  constructor() {
    effect(() => {
      const required = this.appHasAllPermissions();
      const current = this.permissions.permissions();
      const allowed = required === null || required.length === 0 ? true : required.every((p) => current.includes(p));
      if (allowed && !this.hasView) {
        this.viewContainer.createEmbeddedView(this.templateRef);
        this.hasView = true;
      } else if (!allowed && this.hasView) {
        this.viewContainer.clear();
        this.hasView = false;
      }
    });
  }
}
