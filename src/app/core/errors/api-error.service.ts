import { Injectable } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FrontendApiError } from './api-error.types';
import { mapBackendFieldToFormControl } from './validation-error.mapper';

@Injectable({ providedIn: 'root' })
export class ApiErrorService {
  /**
   * Aplica erros de validação ao FormGroup.
   * Marca controlos como touched e foca o primeiro inválido.
   */
  applyValidationErrors(form: FormGroup, error: FrontendApiError): string | null {
    if (error.details.length === 0) return null;
    let firstInvalidField: string | null = null;

    for (const detail of error.details) {
      const controlName = mapBackendFieldToFormControl(detail.field);
      const control = form.get(controlName);
      if (control) {
        control.setErrors({ serverError: detail.message });
        control.markAsTouched();
        control.markAsDirty();
        if (firstInvalidField === null) firstInvalidField = controlName;
      }
    }

    if (firstInvalidField !== null) {
      // Focus após tick
      setTimeout(() => {
        const el = document.querySelector(`[formControlName="${firstInvalidField}"]`) as HTMLElement | null;
        el?.focus();
      }, 0);
    }

    // Se nenhum campo mapeado, devolve mensagem global
    const unmapped = error.details.filter((d) => !form.get(mapBackendFieldToFormControl(d.field)));
    if (unmapped.length > 0) {
      return unmapped.map((d) => d.message).join(' ');
    }
    return null;
  }

  /**
   * Limpa erros de servidor antes de nova submissão.
   */
  clearServerErrors(form: FormGroup): void {
    for (const key of Object.keys(form.controls)) {
      const ctrl = form.get(key);
      if (ctrl?.hasError('serverError')) {
        const rest = { ...ctrl.errors };
        delete rest['serverError'];
        ctrl.setErrors(Object.keys(rest).length > 0 ? rest : null);
      }
    }
  }
}
