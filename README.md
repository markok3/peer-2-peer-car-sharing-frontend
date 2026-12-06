# Peer-to-peer car sharing: frontend

Next.js 16 (App Router), TypeScript, Tailwind CSS v4, shadcn/ui, Redux Toolkit.

## Run

```bash
nvm use               # Node 22 (see .nvmrc)
npm install
cp .env.example .env.local
npm run dev           # http://localhost:3000
```

| Script | What it does |
|---|---|
| `npm run dev` | Dev server with Turbopack |
| `npm run build` | Production build (also type-checks) |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint, including the architecture import rules |

Architecture and conventions: [CONVENTIONS.md](CONVENTIONS.md). Design system: [design-system/README.md](design-system/README.md), preview in `design-system/preview.html`.
