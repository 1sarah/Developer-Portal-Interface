# SWAPI Developer Portal

An Angular API reference for the [Star Wars API](https://swapi.dev), built on the same pattern as Vuka portal:

- `src/app/features/api-reference/api-configs.ts`: the `API_CONFIGS` map (title, breadcrumbs, `swaggerUrl`, `filterPath`) and the sidebar `NAV`.
- `api-reference.routes.ts`: one route per endpoint, all pointing at the shared component and passing `data: { configKey }`.
- `shared/api-shared.component.*`: loads the Swagger spec, filters it by `filterPath` and shows parameters, example responses, a live **Try it** console and a cURL snippet.
- `request-headers`: extra headers saved in the browser and added to every request.
- `public/swapi-swagger.json`: a hand-written Swagger 2.0 spec for SWAPI, which doesn't publish one of its own.

To add an endpoint, add a path to the spec, an entry to `API_CONFIGS` and an item to `NAV`.

## Run locally
```bash
npm install
npm start        # http://localhost:4200
```

## Deploy
Push to `main`. The workflow in `.github/workflows/deploy.yml` builds the app and publishes it to GitHub Pages.
Do this once first: **Settings → Pages → Source: GitHub Actions**.
