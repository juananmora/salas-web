# salas-web

Portal web para reservar salas de reuniones.

Web front of salas: static HTML, CSS and ES modules, no dependencies. The browser calls salas-api directly (`GET /rooms`, `GET /reservations?date=YYYY-MM-DD`, `POST /reservations`); the site's own server only serves static files. The API base URL is `API_URL` at build time (default `http://localhost:3000`) and is written to `dist/config.js`. The site is served on `PORT` (8080 by default), a different port from the API. The API must allow CORS from the site's origin.

## Commands

- `npm test`: unit tests; writes `reports/junit.xml` and `reports/lcov.info`.
- `API_URL=http://localhost:3000 npm run build && npm start`: builds `dist/` and serves it on `PORT` (8080). The container runs the build at start, so `API_URL` is read from its environment.

## Layout

- Page in `public/`, logic in `src/`, tests in `test/*.test.js`.
- `compose.yaml`: how the component runs in an environment (`APP_VERSION`, `APP_ENV`, `API_URL`).
- `scripts/deploy.sh <env>` and `scripts/smoke-test.sh <env>`: what the deployment pipelines run.

## How changes are made (OpenSpec)

Each change is one OpenSpec change in `openspec/changes/<slug>/` (proposal.md, specs deltas, tasks.md),
archived into `openspec/specs/` before the pull request. Agent reports live in `reports/iter-<N>/`.

Rules: no runtime dependencies; new behaviour arrives with unit tests (80 % line coverage at least);
escape what is rendered and validate what is received; never commit secrets; one feature per pull request.
A release is a tag `vX.Y.Z`; deployments only install released versions.

Agents: `dlv-orchestrator` (spec and plan), `dlv-frontend-engineer` (implementation), `dlv-qa-engineer` (tests),
`dlv-security-engineer` (security gate), `dlv-reviewer` (independent review).
