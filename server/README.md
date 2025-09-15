## Server (NestJS) — Naver Web Track

Backend service for the Naver Vietnam AI Hackathon web track. Built with NestJS 11, MongoDB (Mongoose), and Express. Serves JSON APIs under the `api` prefix.

### Tech stack

- **Runtime**: Node.js 22, pnpm
- **Framework**: NestJS 11, Express 5
- **Database**: MongoDB 6/7 via Mongoose 8
- **Auth/Utils**: bcrypt, zod

### Requirements

- Node.js >= 20 (recommended 22)
- pnpm >= 8
- MongoDB instance (local or cloud)

### Install

```bash
pnpm install
```

### Environment variables

Create `server/.env` (or export in your shell). Defaults shown in comments.

```bash
# Server
_PORT_SERVER=3009                # default: 3009
PORT_CORS_CLIENT=5173            # default: 5173 (Vite client)

# Database
_MONGO_URI=mongodb://127.0.0.1:27017/naver-hackathon-web-track
# Optional if your URI embeds credentials
_MONGO_USER=
_MONGO_PASS=
```

Notes:

- API base path: `http://localhost:${_PORT_SERVER}/api`
- CORS allows `http://localhost:${PORT_CORS_CLIENT}` by default

### Run

```bash
# development
pnpm start

# watch mode
pnpm start:dev

# production (compile then run)
pnpm build && pnpm start:prod
```

### Seeding

Seed scripts will connect using `_MONGO_URI`.

```bash
# full seed for development
pnpm seed

# minimal dataset
pnpm seed:minimal

# comprehensive dataset
pnpm seed:comprehensive

# seed with sample user-centric data
pnpm seed:user
```

### Project layout (server)

- `src/modules/*`: feature modules — `auth`, `users`, `tasks`, `analytics`, `calendar`
- `src/common/*`: shared constants, database config, schemas, pipes
- `src/scripts/*`: seed scripts
- `src/main.ts`: app bootstrap, global config, CORS, compression

### API base

All routes are prefixed with `api`, e.g. `GET /api/tasks`, `POST /api/auth/login`.

### Lint & Test

```bash
pnpm lint
pnpm test
pnpm test:cov
```

If you run Mongo locally, expose it to the container or use a cloud URI in `_MONGO_URI`.

### Deployment (Vercel)

This project includes `vercel.json`. Typical flow:

```bash
pnpm vercel:link      # one-time
pnpm vercel:env       # pull envs to .env.local (adjust as needed)
pnpm deploy           # production
pnpm deploy:preview   # preview
```

### Troubleshooting

- Cannot connect to MongoDB: verify `_MONGO_URI` and network access
- CORS blocked: ensure `PORT_CORS_CLIENT` matches the client dev server port
- Port in use: change `_PORT_SERVER` or free the port

### License

This server code is UNLICENSED (see `package.json`).
