import { Component, ElementRef, EventEmitter, Input, Output, QueryList, ViewChildren, AfterViewInit } from '@angular/core';

@Component({
  selector: 'app-otp-input',
  standalone: true,
  template: `
    <div class="otp-wrap" role="group" [attr.aria-label]="ariaLabel">
      @for (i of indices; track i) {
        <input
          #otp
          type="text"
          inputmode="numeric"
          autocomplete="one-time-code"
          maxlength="1"
          [value]="values[i] ?? ''"
          (input)="onInput($event, i)"
          (keydown)="onKeyDown($event, i)"
          (paste)="onPaste($event)"
          (focus)="onFocus(i)"
          [disabled]="disabled"
          [attr.aria-label]="'Dígito ' + (i + 1) + ' de ' + length"
          [attr.inputmode]="inputMode"
        />
      }
    </div>
  `,
  styles: [
    `
      .otp-wrap {
        display: flex;
        gap: 8px;
        justify-content: center;
      }
      .otp-wrap input {
        width: 44px;
        height: 48px;
        text-align: center;
        font-size: 18px;
        font-weight: 700;
        letter-spacing: 0.5px;
        border: 1px solid var(--border);
        border-radius: 10px;
        background: var(--surface);
        color: var(--ink);
        outline: none;
        transition:
          border-color 0.2s var(--ease),
          background 0.2s var(--ease),
          transform 0.12s var(--ease);
      }
      .otp-wrap input:focus {
        border-color: var(--blue);
        background: var(--surface);
        box-shadow: 0 0 0 3px var(--blue-soft);
      }
      .otp-wrap input:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }
      .otp-wrap input.has-value {
        border-color: var(--border-strong);
      }
      .otp-wrap input.error {
        border-color: var(--red);
        background: var(--red-soft);
      }
      .otp-wrap input.success {
        border-color: var(--green);
        background: var(--green-soft);
      }
      @media (max-width: 380px) {
        .otp-wrap input {
          width: 38px;
          height: 44px;
          font-size: 16px;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .otp-wrap input {
          transition: none !important;
        }
      }
    `,
  ],
})
export class OtpInputComponent implements AfterViewInit {
  @Input() length = 6;
  @Input() disabled = false;
  @Input() ariaLabel = 'Código de verificação de 6 dígitos';
  @Input() hasError = false;
  @Input() hasSuccess = false;
  @Input() inputMode: 'numeric' | 'text' = 'numeric';

  @Output() codeChange = new EventEmitter<string>();
  @Output() completed = new EventEmitter<string>();

  @ViewChildren('otp') inputs!: QueryList<ElementRef<HTMLInputElement>>;

  values: string[] = Array.from({ length: 6 }, () => '');

  get indices(): readonly number[] {
    return Array.from({ length: this.length }, (_, i) => i);
  }

  ngAfterViewInit(): void {
    this.focusAt(0);
  }

  focusAt(index: number): void {
    const el = this.inputs.get(index)?.nativeElement;
    if (el) {
      el.focus();
      el.select();
    }
  }

  onFocus(index: number): void {
    const el = this.inputs.get(index)?.nativeElement;
    if (el) el.select();
  }

  onInput(event: Event, index: number): void {
    const input = event.target as HTMLInputElement;
    const raw = input.value;
    const sanitized = raw.replace(/\D/g, '').slice(-1);
    this.values[index] = sanitized;
    input.value = sanitized;
    this.syncClasses();
    if (sanitized && index < this.length - 1) {
      this.focusAt(index + 1);
    }
    this.emit();
  }

  onKeyDown(event: KeyboardEvent, index: number): void {
    const key = event.key;
    if (key === 'Backspace') {
      event.preventDefault();
      if (this.values[index]) {
        this.values[index] = '';
        const el = this.inputs.get(index)?.nativeElement;
        if (el) el.value = '';
      } else if (index > 0) {
        this.values[index - 1] = '';
        const prev = this.inputs.get(index - 1)?.nativeElement;
        if (prev) prev.value = '';
        this.focusAt(index - 1);
      }
      this.syncClasses();
      this.emit();
      return;
    }
    if (key === 'ArrowLeft' && index > 0) {
      event.preventDefault();
      this.focusAt(index - 1);
    }
    if (key === 'ArrowRight' && index < this.length - 1) {
      event.preventDefault();
      this.focusAt(index + 1);
    }
  }

  onPaste(event: ClipboardEvent): void {
    const text = event.clipboardData?.getData('text') ?? '';
    const digits = text.replace(/\D/g, '').slice(0, this.length);
    if (!digits) return;
    event.preventDefault();
    for (let i = 0; i < this.length; i++) {
      this.values[i] = digits[i] ?? '';
      const el = this.inputs.get(i)?.nativeElement;
      if (el) el.value = this.values[i];
    }
    this.syncClasses();
    const last = Math.min(digits.length, this.length) - 1;
    this.focusAt(last >= 0 ? last : 0);
    this.emit();
  }

  setCode(code: string): void {
    const digits = code.replace(/\D/g, '').slice(0, this.length);
    for (let i = 0; i < this.length; i++) {
      this.values[i] = digits[i] ?? '';
      const el = this.inputs.get(i)?.nativeElement;
      if (el) el.value = this.values[i];
    }
    this.syncClasses();
    this.emit();
  }

  clear(): void {
    this.values = Array.from({ length: this.length }, () => '');
    this.inputs.forEach((ref) => {
      ref.nativeElement.value = '';
    });
    this.syncClasses();
    this.focusAt(0);
    this.emit();
  }

  getCode(): string {
    return this.values.join('');
  }

  isComplete(): boolean {
    return this.values.every((v) => v !== '' && v !== undefined) && this.values.join('').length === this.length;
  }

  private syncClasses(): void {
    this.inputs.forEach((ref, idx) => {
      const el = ref.nativeElement;
      el.classList.toggle('has-value', !!this.values[idx]);
      el.classList.toggle('error', this.hasError);
      el.classList.toggle('success', this.hasSuccess);
    });
  }

  private emit(): void {
    const code = this.getCode();
    this.codeChange.emit(code);
    if (this.isComplete()) {
      this.completed.emit(code);
    }
  }
}
