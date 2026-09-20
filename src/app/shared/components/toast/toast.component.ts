import { Component, inject } from '@angular/core';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  template: `
    <div class="toast-container">
      @for (toast of notifications.toasts(); track toast.id) {
        <div class="toast" [class]="toast.type">
          <div class="t-icon">
            <i
              [class]="
                toast.type === 'success'
                  ? 'fa-solid fa-circle-check'
                  : toast.type === 'error'
                    ? 'fa-solid fa-circle-xmark'
                    : toast.type === 'warning'
                      ? 'fa-solid fa-triangle-exclamation'
                      : 'fa-solid fa-circle-info'
              "
            ></i>
          </div>
          <div class="t-body">
            <div class="t-title">{{ toast.title }}</div>
            <div class="t-msg">{{ toast.message }}</div>
          </div>
          <button class="modal-close" style="width:24px;height:24px;font-size:11px" (click)="notifications.dismiss(toast.id)">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
      }
    </div>
  `,
})
export class ToastContainerComponent {
  readonly notifications = inject(NotificationService);
}
