# FinanceHelper

FinanceHelper is a personal budgeting prototype for keeping account balances,
income, expenses and planned payments in one place. It combines a dashboard with
an AI advisor that can explain the budget and propose changes for review. Its
calculations depend on the records entered, and model-generated advice can be
wrong. Changes affect local financial records; this app does not transfer money.

## Verify without service credentials

Use a fresh checkout, Python **3.14**, Node **24** and npm **11**. The commands
below use a macOS/Linux shell. Chromium installation needs internet access and,
on Linux, may request permission to install system dependencies. No `.env`,
service account, personal database or API key is needed.

Start in the repository root:

```bash
python3.14 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -r requirements-dev.txt
export PYTHON_DOTENV_DISABLED=1
pytest -q tests/test_advisor_flow.py
pytest
```

Expect **20 advisor-flow tests** to pass, then **293 default tests** to pass with
**28 paid `llm_eval` tests deselected**. Dependency warnings may appear.
[The fixtures](tests/conftest.py) create a fresh temporary SQLite database with
the real schema and fabricated users for each database test. Authentication is
overridden in tests, and model calls are mocked. These overrides are not an
application login mode.

From the same repository root, run the frontend checks.

```bash
cd frontend
npm ci
npm run lint
npm run build
npx playwright install --with-deps chromium
npm run test:e2e
cd ..
```

The build writes `frontend/dist/`.
Playwright starts and stops its own Vite server on **127.0.0.1:3101**. Keep that
port free; no separately running backend is needed. Browser tests mock API
responses, including [CRUD save tests](frontend/tests/crud-save.spec.js) for
accounts, expenses and income. These tests cover form submissions and refreshed
lists. Live authentication and persistence require separate verification.

## A proposed balance change

Suppose the records show a $1,000 credit-card balance and $2,000 in checking.
A proposed $300 card payment previews $700 on the card and $1,700 in checking.
The server stores a pending action; confirmation applies the changes through
the service layer and records an audit entry. Cancellation declines the action
without applying it. If a balance changes after the proposal, confirmation is
rejected with HTTP 409. Repeated confirmation is also rejected with HTTP 409.

[Advisor-flow tests](tests/test_advisor_flow.py) exercise this path using
fabricated proposals and the real application/database, without calling a
model. [The advisor guide](docs/advisor.md) explains read-only advice, proposals,
confirmation and conversation lifetime. [Cross-user isolation
tests](tests/test_cross_user_isolation.py) verify ownership boundaries for
accounts, snapshots, expenses, income and settings; advisor-flow tests also
reject confirmation of another user's proposal.

## How it fits together

The [React/Vite client](frontend/src) calls `/api` endpoints in the
[FastAPI application](backend/main.py) and [routers](backend/routers).
[Calculation modules](backend/lib) compute dates and money deterministically;
[services](backend/services) implement record changes and ownership rules.
[SQLite persistence](backend/db.py) stores users, financial records, pending
actions and audit history. Money is stored in integer cents. The model proposes
actions; server-side validation and service code control the writes.

## Local development and optional services

After the verification setup, activate the same virtual environment in a
terminal at the repository root. Use an explicitly disposable database:

```bash
source .venv/bin/activate
export PYTHON_DOTENV_DISABLED=1
FINANCEHELPER_DEV_DIR="$(mktemp -d)"
export DB_PATH="$FINANCEHELPER_DEV_DIR/finance.db"
printf 'Disposable database: %s\n' "$DB_PATH"
uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

In a second terminal, from the repository root:

```bash
cd frontend
npm run dev -- --host 127.0.0.1 --strictPort
```

Open **http://127.0.0.1:3000**. Vite uses port **3000** and proxies `/api` to
**http://localhost:8000** as configured in [vite.config.js](frontend/vite.config.js).
Stop both servers with Ctrl-C. This verifies startup and serves the frontend
assets without credentials. Authenticated screens still require Stytch;
unauthenticated protected API requests return 401. This is not a standalone
interactive demo with a test login. `DB_PATH` avoids the default repository-root
`finance.db`; do not point it at an existing personal database.

Optional integrations are separate from the quickstart:

- **Stytch authentication:** `STYTCH_PROJECT_ID`, `STYTCH_PUBLIC_TOKEN` and
  `STYTCH_SECRET`, with matching `BACKEND_URL` and `FRONTEND_URL`. The local
  defaults are `http://localhost:8000` and `http://localhost:3000`; configured
  login redirects/origins must agree. No live login was verified here.
- **Anthropic advice/evaluations:** `ANTHROPIC_API_KEY`. Real advisor requests
  and explicit `llm_eval` runs can incur API charges. Default tests exclude the
  paid marker. The [evaluation workflow](.github/workflows/llm-eval.yml) is
  manual-only and rejects a missing key before running evaluations.
- **Litestream/R2 backup and recovery:** `LITESTREAM_REPLICA_BUCKET`,
  `LITESTREAM_REPLICA_ENDPOINT`, `LITESTREAM_ACCESS_KEY_ID`,
  `LITESTREAM_SECRET_ACCESS_KEY`, `LITESTREAM_AGE_RECIPIENT` and
  `LITESTREAM_AGE_IDENTITY`; see the [restore guide](docs/litestream.md).
  The manual [backup verification workflow](.github/workflows/backup-verify.yml)
  uses separate read-only `LITESTREAM_VERIFY_ACCESS_KEY_ID` and
  `LITESTREAM_VERIFY_SECRET_ACCESS_KEY` secrets. No live replica was accessed;
  current backup health remains unknown.

## Verification and deployment

[Tests](.github/workflows/test.yml) and [security checks](.github/workflows/security.yml)
run on pull requests and pushes to `main`. A feature branch push with an open
PR triggers one set of checks. Security checks also run weekly. See
[GitHub Actions](https://github.com/daltonbehringer/FinanceHelper/actions) for
the current results and check the Vercel status on the same commit.

The security workflow checks Git history, Python dependencies, high and
critical npm advisories, and the production bundle for secret patterns.
Run `npm audit` in `frontend/` to check all severity levels.

### Individual PR results on December 25, 2026

| Change | Hosted evidence |
| --- | --- |
| [Node 24 and Actions v7](https://github.com/daltonbehringer/FinanceHelper/pull/12) | [Tests](https://github.com/daltonbehringer/FinanceHelper/actions/runs/51800865593) and [security checks](https://github.com/daltonbehringer/FinanceHelper/actions/runs/51800865580) passed. |
| [Request cancellation and lint](https://github.com/daltonbehringer/FinanceHelper/pull/13) | [Strict ESLint, 64 browser tests and 293 Python tests passed](https://github.com/daltonbehringer/FinanceHelper/actions/runs/51801883342). |
| [Dependency patches](https://github.com/daltonbehringer/FinanceHelper/pull/14) | [The npm install reported zero vulnerabilities](https://github.com/daltonbehringer/FinanceHelper/actions/runs/51802368799/job/160148311188). |

These results cover separate commits. Confirm the combined result on `main`
after merging. Paid model evaluations and backup restore drills run manually.
A passing PR does not verify live login, model quality or remote restore health.
