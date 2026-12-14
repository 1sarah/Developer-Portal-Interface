import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, shareReplay, map } from 'rxjs';

export interface Operation {
  method: string; path: string; summary?: string; description?: string;
  parameters: any[]; responses: Record<string, any>; consumes?: string[]; produces?: string[];
}

@Injectable({ providedIn: 'root' })
export class SwaggerService {
  private http = inject(HttpClient);
  private cache = new Map<string, Observable<any>>();

  spec(url: string): Observable<any> {
    if (!this.cache.has(url)) this.cache.set(url, this.http.get(url).pipe(shareReplay(1)));
    return this.cache.get(url)!;
  }

  operations(url: string, path: string, method?: string): Observable<{ spec: any; ops: Operation[] }> {
    return this.spec(url).pipe(map(spec => {
      const item = spec.paths?.[path] ?? {};
      const ops = Object.entries(item)
        .filter(([m]) => !method || m === method)
        .map(([m, op]: [string, any]) => ({ method: m, path, ...op, parameters: op.parameters ?? [] }));
      return { spec, ops };
    }));
  }

  /** Build an example JSON value from a schema ($ref resolved against the spec). */
  example(schema: any, spec: any, depth = 0): any {
    if (!schema || depth > 5) return null;
    if (schema.$ref) return this.example(spec.definitions?.[schema.$ref.split('/').pop()], spec, depth + 1);
    if (schema.example !== undefined) return schema.example;
    if (schema.enum) return schema.enum[0];
    switch (schema.type) {
      case 'array': return [this.example(schema.items, spec, depth + 1)];
      case 'integer': case 'number': return 0;
      case 'boolean': return true;
      case 'string': return schema.format === 'date-time' ? new Date().toISOString() : 'string';
      default: {
        const o: any = {};
        for (const [k, v] of Object.entries(schema.properties ?? {})) o[k] = this.example(v, spec, depth + 1);
        return o;
      }
    }
  }
}
