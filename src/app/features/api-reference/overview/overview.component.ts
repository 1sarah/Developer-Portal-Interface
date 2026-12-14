import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NAV, API_CONFIGS } from '../api-configs';
import { SwaggerService } from '../../../core/swagger.service';
import { AsyncPipe } from '@angular/common';
import { SWAGGER_URL } from '../api-configs';

@Component({
  selector: 'app-overview',
  imports: [RouterLink, AsyncPipe],
  template: `
    <h1>SWAPI Developer Portal</h1>
    @if (spec$ | async; as s) { <p class="lead">{{ s.info.description }}</p>
      <p><strong>Base URL:</strong> <code>https://{{ s.host }}{{ s.basePath }}</code> &nbsp;·&nbsp; <a href="swapi-swagger.json" target="_blank">Download Swagger JSON</a></p> }
    <div class="cards">
      @for (g of nav; track g.label) {
        <div class="card">
          <h2>{{ g.label }}</h2>
          @for (i of g.items; track i.key) {
            <a [routerLink]="'/api-reference/' + i.route">{{ cfg[i.key].title }}</a>
          }
        </div>
      }
    </div>
    <h2 class="sub">Getting started</h2>
    <ol>
      <li>Pick an endpoint from the sidebar.</li>
      <li>Fill in the parameters on the <em>Try it</em> panel and press <em>Send request</em> — calls go to the live swapi.dev.</li>
      <li>Copy the generated cURL to use from your own code.</li>
    </ol>`,
  styles: [`
    h1 { font-size: 30px; margin: 0 0 8px; } .lead { color: var(--muted); max-width: 720px; }
    .cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px; margin: 24px 0; }
    .card { background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 16px; h2 { font-size: 16px; margin: 0 0 10px; } a { display: block; padding: 4px 0; color: var(--link); text-decoration: none; &:hover { text-decoration: underline; } } }
    .sub { font-size: 18px; } code { background: var(--soft); padding: 2px 6px; border-radius: 5px; } a { color: var(--link); }`],
})
export class OverviewComponent {
  nav = NAV; cfg = API_CONFIGS;
  spec$ = inject(SwaggerService).spec(SWAGGER_URL);
}