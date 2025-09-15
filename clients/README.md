## Client (React + Vite) — Naver Web Track

Frontend for the Naver Vietnam AI Hackathon web track. Built with React 19, Vite 7, TailwindCSS 4, and TanStack Query 5. Communicates with the server via Axios.

### Tech stack

- **Runtime**: Node.js 22, pnpm
- **Framework**: React 19, Vite 7
- **UI**: TailwindCSS 4, Radix UI primitives
- **State/Data**: TanStack Query 5, Zustand
- **Networking**: Axios
- **Other**: dnd-kit, recharts, react-window, zod, CKEditor

### Requirements

- Node.js >= 20 (recommended 22)
- pnpm >= 8
- A running backend API (see `server/README.md`)

### Install

```bash
pnpm install
```

### Environment variables

Create `clients/.env` (or `.env.local`).

```bash
# Server API base (no trailing slash), e.g. http://localhost:3009
VITE_BASE_URL_SERVER=
```

Notes:

- Requests target `${VITE_BASE_URL_SERVER}/api/...`
- The dev server runs on `http://localhost:5173` by default

### Scripts

```bash
# start dev server at http://localhost:5173
pnpm dev

# type-check and build to clients/dist
pnpm build

# preview production build at http://localhost:4173
pnpm preview

# run linter
pnpm lint
```

### Project layout (clients)

- `src/components/*`: UI components and feature modules
  - `features/auth/*`: auth pages, API bindings, zod validations
  - `features/analytics/*`: analytics dashboard and hooks
  - `calendar-view.tsx`, `student-info.tsx`: core pages
- `src/common/lib/axios.ts`: Axios base with token handling
- `src/common/venv/index.ts`: env access for `VITE_BASE_URL_SERVER`
- `src/routes/*`, `src/layouts/*`: routing and layouts
- `src/stores/*`: zustand stores and contexts

### API configuration

- Base URL is defined in `src/common/venv/index.ts`:
  - `export const BASE_URL_SERVER = import.meta.env.VITE_BASE_URL_SERVER`
- Feature APIs use `BaseApi` from `src/common/lib/axios.ts`
- All server endpoints are under `/api` prefix

### Running with the server

1) Start the server (default `http://localhost:3009`): see `server/README.md`
2) Set `VITE_BASE_URL_SERVER=http://localhost:3009` in `clients/.env`
3) Start the client: `pnpm dev`

### Build output

- Production build outputs to `clients/dist/`
- Static assets live in `clients/public/`

### Deployment

- You can serve `clients/dist` with any static host
- Repo includes helper scripts in `scripts/deploy-client.*` at repo root

### Troubleshooting

- 401/redirect to login: token expired; the Axios interceptor will clear token and redirect
- Network errors: verify `VITE_BASE_URL_SERVER` and that the server is running
- CORS errors: ensure the server allows `http://localhost:5173` (see server CORS config)

### License

Client code is UNLICENSED (see `package.json`).
