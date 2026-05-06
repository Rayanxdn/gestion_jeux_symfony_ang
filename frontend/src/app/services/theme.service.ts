import { Injectable, signal } from '@angular/core';

export type AppTheme = 'dark' | 'light';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  currentTheme = signal<AppTheme>(this.getInitialTheme());

  constructor() {
    this.applyTheme(this.currentTheme());
  }

  toggleTheme(): void {
    const nextTheme: AppTheme = this.currentTheme() === 'dark' ? 'light' : 'dark';

    this.currentTheme.set(nextTheme);
    this.applyTheme(nextTheme);
    localStorage.setItem('theme', nextTheme);
  }

  isLightTheme(): boolean {
    return this.currentTheme() === 'light';
  }

  isDarkTheme(): boolean {
    return this.currentTheme() === 'dark';
  }

  private getInitialTheme(): AppTheme {
    const savedTheme = localStorage.getItem('theme');

    if (savedTheme === 'light' || savedTheme === 'dark') {
      return savedTheme;
    }

    return 'dark';
  }

  private applyTheme(theme: AppTheme): void {
    document.documentElement.setAttribute('data-theme', theme);
  }
}