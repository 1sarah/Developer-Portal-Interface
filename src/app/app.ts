import { Component, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from './core/auth.service';
import { FormsModule } from '@angular/forms';
import { UpperCasePipe } from '@angular/common';
import { NAV, API_CONFIGS } from './features/api-reference/api-configs';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, FormsModule, UpperCasePipe],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  cfg = API_CONFIGS;
  auth = inject(AuthService);
  private router = inject(Router);
  logout() { this.auth.logout(); this.router.navigateByUrl('/login'); }
  q = signal('');
  menuOpen = signal(false);
  /** Groups the user has expanded. The group holding the current page opens itself. */
  expanded = signal<Set<string>>(new Set());

  constructor() {
    this.router.events.subscribe(() => {
      const url = this.router.url;
      const g = NAV.find(g => g.items.some(i => url.endsWith('/' + i.route)));
      if (g && !this.expanded().has(g.label)) this.expanded.update(s => new Set(s).add(g.label));
    });
  }

  isOpen(label: string) { return !!this.q() || this.expanded().has(label); }
  toggle(label: string) {
    this.expanded.update(s => { const n = new Set(s); n.has(label) ? n.delete(label) : n.add(label); return n; });
  }
  dark = signal(this.initDark());

  nav() {
    const q = this.q().toLowerCase();
    return NAV.map(g => ({ ...g, items: g.items.filter(i => !q || (g.label + ' ' + this.cfg[i.key].title + ' ' + this.cfg[i.key].filterPath).toLowerCase().includes(q)) }))
      .filter(g => g.items.length);
  }
  toggleDark() {
    this.dark.update(d => !d);
    try { localStorage.setItem('sw.dark', this.dark() ? '1' : '0'); } catch {}
  }
  private initDark() {
    try { const v = localStorage.getItem('sw.dark'); if (v) return v === '1'; } catch {}
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  }
}