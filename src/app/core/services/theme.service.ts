import { Injectable, signal, effect } from '@angular/core';

export type Theme = 'light' | 'dark' | 'system';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly storageKey = 'ortreport.theme';
  private readonly themeSignal = signal<Theme>(this.loadInitial());
  readonly theme = this.themeSignal.asReadonly();

  constructor() {
    effect(() => {
      const theme = this.themeSignal();
      this.applyTheme(theme);
      try {
        localStorage.setItem(this.storageKey, theme);
      } catch {
        // storage unavailable
      }
    });
    this.applyTheme(this.themeSignal());
  }

  toggle(): void {
    const current = this.themeSignal();
    const resolved = this.resolveTheme(current);
    const next: Theme = resolved === 'dark' ? 'light' : 'dark';
    this.themeSignal.set(next);
  }

  setTheme(theme: Theme): void {
    this.themeSignal.set(theme);
  }

  isDark(): boolean {
    return this.resolveTheme(this.themeSignal()) === 'dark';
  }

  private loadInitial(): Theme {
    try {
      const saved = localStorage.getItem(this.storageKey) as Theme | null;
      if (saved === 'light' || saved === 'dark' || saved === 'system') return saved;
    } catch {
      // ignore
    }
    return 'light';
  }

  private resolveTheme(theme: Theme): 'light' | 'dark' {
    if (theme === 'system') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return theme;
  }

  private applyTheme(theme: Theme): void {
    const resolved = this.resolveTheme(theme);
    document.documentElement.setAttribute('data-theme', resolved);
  }
}
