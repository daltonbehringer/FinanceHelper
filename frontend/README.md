# FinanceHelper frontend

Run these commands from `frontend/` with Node 24 and npm 11.

```sh
npm ci
npm run lint
npm run build
npx playwright install --with-deps chromium
npm run test:e2e
npm audit
```

Playwright starts Vite on `127.0.0.1:3101`. Keep the port free. The browser
tests use mock responses and need no production credentials or paid API calls.

## Route loading

The shell and session providers stay mounted as pages load. Each page has
a dynamic import in [App.jsx](src/App.jsx). Chart code loads with History.
If a page cannot load, the user can retry by reloading or navigate away.
[Shell tests](tests/app-shell.spec.js) simulate a failed History import.

After a build, check `dist/assets/` for separate route files. In a fresh
browser session, opening Chat should leave History and ECharts unloaded.
Navigating to History should fetch both. Compare transferred sizes using
the network panel with caching disabled. The bundle warning threshold is
unchanged.

For live development, see the [project setup](../README.md#local-development-and-optional-services).
