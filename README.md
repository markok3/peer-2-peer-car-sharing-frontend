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
