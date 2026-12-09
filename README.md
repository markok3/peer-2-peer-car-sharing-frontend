# Peer-to-peer car sharing: frontend

Next.js 16 (App Router), TypeScript, Tailwind CSS v4, shadcn/ui, Redux Toolkit.

## Run

Start the backend first (PostgreSQL, Keycloak and the API, see `../peer-2-peer-car-sharing/README.md`).

```bash
nvm use               # Node 22 (see .nvmrc)
npm install
cp .env.example .env.local
npx auth secret       # writes AUTH_SECRET into .env.local
npm run dev           # http://localhost:3000
```

Log in with the demo users of the backend's Keycloak realms: `bo.renter@example.com` / `renter-demo-pass` on the renter site,
`ana.host@example.com` / `host-demo-pass` on the host portal (http://localhost:3000/host).

| Script | What it does |
|---|---|
| `npm run dev` | Dev server with Turbopack |
| `npm run build` | Production build (also type-checks) |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint, including the architecture import rules |

Architecture and conventions: [CONVENTIONS.md](CONVENTIONS.md). Design system: [design-system/README.md](design-system/README.md), preview in `design-system/preview.html`.

## Login page (Keycloak theme)

There is no login form in this app. `/login`, `/signup`, `/host/login` and `/host/signup` start the Keycloak login
for the renter or host realm, and Keycloak shows our own page: `keycloak-theme/`, a separate Keycloakify (React +
Vite) project built with the same shadcn components and Midnight Pink tokens. It is the single login/sign-up page
with the renter/host double slider.

Keycloak is served under this app's own URL: `next.config.ts` forwards `http://localhost:3000/auth/*` to Keycloak on
8180, so the login stays on localhost:3000. Switching between renter and host, or between Log in and Sign up,
happens in place without reloading the page. The theme prepares the other realm's login in the background while the
panel slides.

```bash
cd keycloak-theme
npm install
npm run build-keycloak-theme   # needs Maven (brew install maven); writes dist_keycloak/carsharing-keycloak-theme.jar
```

The backend's docker-compose mounts that jar into Keycloak; restart the Keycloak container after rebuilding it.
To work on a page without Keycloak, uncomment the mock block in `keycloak-theme/src/main.tsx` and run `npm run dev`
there.

## Container image (Kubernetes)

`Dockerfile` builds the standalone Next.js server for the Kubernetes setup, which lives in its own repository
(`../peer-2-peer-car-sharing-gitops`: chart `charts/frontend`, see its README; Argo CD deploys from it). There an Ingress puts everything on one address: `/api/v1` and
`/ws` go to the gateway, `/auth` to Keycloak, the rest (pages and this app's `/api/auth`) here. So the browser calls
the API on its own origin (`NEXT_PUBLIC_API_BASE_URL=/api`) and this server calls the gateway directly
(`API_INTERNAL_BASE_URL=http://gateway:8080/api`); no CORS.

`NEXT_PUBLIC_*` values are built into the browser's code, so they are build arguments. Build with the public keys of
your `.env.local` (Maps, Stripe's publishable key; the secrets never go into the image):

```bash
docker build -t carsharing/frontend \
  $(grep -E '^NEXT_PUBLIC_(GOOGLE_MAPS_API_KEY|GOOGLE_MAPS_MAP_ID|STRIPE_PUBLISHABLE_KEY)=' .env.local | sed 's/^/--build-arg /') .
```

Everything else (Keycloak, client secrets, `AUTH_SECRET`, `AUTH_URL`) is set at run time by the chart.
