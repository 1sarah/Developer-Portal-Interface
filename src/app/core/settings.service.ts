import { Injectable, signal } from '@angular/core';

/** Extra request headers, kept for this browser (like Vuka's request-headers page). SWAPI needs no auth. */
@Injectable({ providedIn: 'root' })
export class SettingsService {
  headers = signal<{ name: string; value: string }[]>(JSON.parse(this.load('sw.headers', '[]')));

  save() {
    try {
      localStorage.setItem('sw.headers', JSON.stringify(this.headers()));
    } catch {}
  }
  private load(k: string, d: string) { try { return localStorage.getItem(k) ?? d; } catch { return d; } }
}
