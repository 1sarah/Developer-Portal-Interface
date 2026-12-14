import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SettingsService } from '../../core/settings.service';

@Component({
  selector: 'app-request-headers',
  imports: [FormsModule],
  template: `
    <nav class="crumbs"><span>Getting Started</span> › <span>Request Headers</span></nav>
    <h1>Request Headers</h1>
    <p class="muted">SWAPI is public and needs no authentication. Every request sends <code>Accept: application/json</code>.
      You can add extra headers below; they're saved in this browser and added to every <em>Try it</em> call and cURL snippet.</p>
    <table>
      <thead><tr><th>Header</th><th>Value</th><th></th></tr></thead>
      <tbody>
        <tr><td><code>Accept</code></td><td><code>application/json</code></td><td class="muted">default</td></tr>
        @for (h of s.headers(); track $index) {
          <tr>
            <td><input [(ngModel)]="h.name" (change)="s.save()" placeholder="X-Header" /></td>
            <td><input [(ngModel)]="h.value" (change)="s.save()" placeholder="value" /></td>
            <td><button (click)="remove($index)">Remove</button></td>
          </tr>
        }
      </tbody>
    </table>
    <button class="add" (click)="add()">+ Add header</button>`,
  styles: [`
    .crumbs { color: var(--muted); font-size: 13px; } h1 { font-size: 26px; } .muted { color: var(--muted); max-width: 720px; }
    table { border-collapse: collapse; width: 100%; max-width: 760px; background: var(--card); border: 1px solid var(--line); border-radius: 10px; margin: 16px 0; }
    th, td { padding: 8px 10px; border-bottom: 1px solid var(--line); text-align: left; }
    input { width: 100%; padding: 6px 8px; border: 1px solid var(--line); border-radius: 6px; font: inherit; background: var(--card); color: var(--fg); box-sizing: border-box; }
    button { border: 1px solid var(--line); background: var(--card); color: var(--fg); border-radius: 6px; padding: 6px 12px; cursor: pointer; }
    .add { background: var(--accent); color: #fff; border: 0; font-weight: 700; } code { background: var(--soft); padding: 2px 6px; border-radius: 5px; }`],
})
export class RequestHeadersComponent {
  s = inject(SettingsService);
  add() { this.s.headers.update(h => [...h, { name: '', value: '' }]); this.s.save(); }
  remove(i: number) { this.s.headers.update(h => h.filter((_, j) => j !== i)); this.s.save(); }
}
