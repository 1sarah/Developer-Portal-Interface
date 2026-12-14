import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { JsonPipe, UpperCasePipe, KeyValuePipe } from '@angular/common';
import { API_CONFIGS, ApiConfig } from '../api-configs';
import { Operation, SwaggerService } from '../../../core/swagger.service';
import { SettingsService } from '../../../core/settings.service';

interface TryState { response?: string; values: Record<string, string>; body?: string; simulated?: boolean; loading: boolean; status?: number; ms?: number; url?: string; error?: string }

/** Equivalent of Vuka's UnderwritingSharedComponent: renders whatever the route's configKey points at. */
@Component({
  selector: 'app-api-shared',
  imports: [FormsModule, JsonPipe, UpperCasePipe, KeyValuePipe],
  templateUrl: './api-shared.component.html',
  styleUrl: './api-shared.component.scss',
})
export class ApiSharedComponent {
  private route = inject(ActivatedRoute);
  private swagger = inject(SwaggerService);
  private http = inject(HttpClient);
  private settings = inject(SettingsService);

  config = signal<ApiConfig | null>(null);
  ops = signal<Operation[]>([]);
  spec = signal<any>(null);
  error = signal<string | null>(null);
  tries: Record<string, TryState> = {};
  tab: Record<string, 'try' | 'curl' | 'schema'> = {};

  baseUrl = computed(() => {
    const s = this.spec();
    return s ? `${s.schemes?.[0] ?? 'https'}://${s.host}${s.basePath ?? ''}` : '';
  });

  constructor() {
    this.route.data.subscribe(d => {
      const cfg = API_CONFIGS[d['configKey']];
      this.config.set(cfg ?? null);
      this.ops.set([]); this.error.set(null); this.tries = {}; this.tab = {};
      if (!cfg) { this.error.set(`No config for "${d['configKey']}"`); return; }
      this.swagger.operations(cfg.swaggerUrl, cfg.filterPath, cfg.method).subscribe({
        next: ({ spec, ops }) => {
          this.spec.set(spec);
          ops.forEach(o => {
            const values: Record<string, string> = {};
            o.parameters.forEach((p: any) => values[p.name] = p.in === 'path' ? '1' : '');
            const bp = this.bodyParam(o);
            this.tries[this.k(o)] = { values, loading: false,
              body: bp ? JSON.stringify(this.swagger.example(bp.schema, spec), null, 2) : undefined };
            this.tab[this.k(o)] = 'try';
          });
          this.ops.set(ops);
        },
        error: e => this.error.set(`Could not load the Swagger spec (${e.status || e.message})`),
      });
    });
  }

  k(o: Operation) { return o.method + o.path; }
  bodyParam(o: Operation) { return o.parameters.find((p: any) => p.in === 'body'); }
  fieldParams(o: Operation) { return o.parameters.filter((p: any) => p.in !== 'body'); }
  isSimulated(o: Operation) { return !!(o as any)['x-simulated']; }

  swaggerExample(schema: any) { return this.swagger.example(schema, this.spec()); }

  responseExample(o: Operation, code: string) {
    const schema = o.responses[code]?.schema;
    return schema ? this.swagger.example(schema, this.spec()) : null;
  }

  buildUrl(o: Operation) {
    const v = this.tries[this.k(o)].values;
    let path = o.path;
    let params = new HttpParams();
    for (const p of o.parameters) {
      if (p.in === 'path') path = path.replace(`{${p.name}}`, encodeURIComponent(v[p.name] ?? ''));
      else if (p.in === 'query' && v[p.name]) params = params.set(p.name, v[p.name]);
    }
    const q = params.toString();
    return this.baseUrl() + path + (q ? '?' + q : '');
  }

  curl(o: Operation) {
    const h = this.settings.headers().filter(x => x.name).map(x => ` \\\n  -H '${x.name}: ${x.value}'`).join('');
    const t = this.tries[this.k(o)];
    const body = this.bodyParam(o) ? ` \\\n  -H 'Content-Type: application/json' \\\n  -d '${JSON.stringify(this.parse(t.body) ?? {})}'` : '';
    return `curl -X ${o.method.toUpperCase()} '${this.buildUrl(o)}' \\\n  -H 'Accept: application/json'${h}${body}`;
  }

  send(o: Operation) {
    const t = this.tries[this.k(o)];
    const missing = this.fieldParams(o).filter((p: any) => p.required && !t.values[p.name]);
    if (missing.length) { t.error = 'Required: ' + missing.map((p: any) => p.name).join(', '); return; }
    let payload: any;
    if (this.bodyParam(o)) {
      payload = this.parse(t.body);
      if (payload === undefined) { t.error = 'Request body is not valid JSON.'; return; }
    }
    if (this.isSimulated(o)) { this.simulate(o, t, payload); return; }
    let headers = new HttpHeaders({ Accept: 'application/json' });
    this.settings.headers().filter(x => x.name).forEach(x => headers = headers.set(x.name, x.value));
    const url = this.buildUrl(o);
    Object.assign(t, { loading: true, error: undefined, response: undefined, simulated: false, status: undefined, url });
    const start = performance.now();
    this.http.request(o.method.toUpperCase(), url, { headers, body: payload, observe: 'response', responseType: 'text' }).subscribe({
      next: r => Object.assign(t, { loading: false, status: r.status, ms: Math.round(performance.now() - start), response: this.pretty(r.body) }),
      error: e => Object.assign(t, { loading: false, status: e.status, ms: Math.round(performance.now() - start),
        response: this.pretty(e.error), error: e.status ? undefined : 'Network error — the API may be down or blocked by CORS.' }),
    });
  }

  /** SWAPI is read-only: echo the body back the way a real create/update would. */
  private simulate(o: Operation, t: TryState, payload: any) {
    const url = this.buildUrl(o);
    Object.assign(t, { loading: true, error: undefined, response: undefined, status: undefined, url });
    const start = performance.now();
    setTimeout(() => {
      const id = o.method === 'put' ? t.values['id'] : String(Math.floor(100 + Math.random() * 900));
      const coll = o.path.split('/')[1];
      const now = new Date().toISOString();
      const res = { ...payload, created: now, edited: now, url: `${this.baseUrl()}/${coll}/${id}/` };
      Object.assign(t, { loading: false, simulated: true, status: o.method === 'post' ? 201 : 200,
        ms: Math.round(performance.now() - start), response: JSON.stringify(res, null, 2) });
    }, 350);
  }

  resetBody(o: Operation) {
    const bp = this.bodyParam(o);
    if (bp) this.tries[this.k(o)].body = JSON.stringify(this.swagger.example(bp.schema, this.spec()), null, 2);
  }

  private parse(b?: string) { try { return JSON.parse(b ?? ''); } catch { return undefined; } }

  copy(text: string) { navigator.clipboard?.writeText(text); }
  private pretty(b: any) { try { return JSON.stringify(JSON.parse(b), null, 2); } catch { return String(b ?? ''); } }
}