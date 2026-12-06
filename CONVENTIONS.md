# Car sharing frontend: project rules

Next.js (App Router) + TypeScript + Tailwind CSS v4 + shadcn/ui + Redux Toolkit.
The backend is the Spring Modulith app in `../peer-2-peer-car-sharing` (modules `accounts`, `listing`, `booking`).
Next.js-specific agent notes are in `AGENTS.md`.

> Scope: do not build features (pages, slices, API calls) until Marko asks for them.
> Do not write tests. Verify changes with `npm run lint`, `npx tsc --noEmit` and `npm run build`.

## Architecture

Feature-based folders, and inside each feature the five layers from
[mrdulin's React + Redux architecture](https://github.com/mrdulin/blog/issues/95):

| Layer | Where | What goes there | Rules |
|---|---|---|---|
| View | `features/<f>/components/`, `components/`, `app/` | React function components: JSX, event handlers | No business logic and no API calls. Get data and actions from hooks. Local UI state logic moves into a UI hook. |
| Controller | `features/<f>/hooks/` | Business hooks (wrap `useAppSelector`/`useAppDispatch`, thunks, API data) and UI hooks (`useState`, derived state) | Components talk to Redux only through these hooks. |
| Data access | `features/<f>/store/` | `<f>Slice.ts`, `<f>Thunks.ts` (`createAppAsyncThunk`), `<f>Selectors.ts` (memoized with `createSelector`) | Thunks own async flow and call api/ services. Selectors derive data; components never reshape store data themselves. |
| Service | `features/<f>/api/`, `lib/api/`, `lib/`, `hooks/` | `<f>Api.ts` functions built on `httpClient`, helpers, generic hooks | API services return typed data or reject with an `ApiError`. Called from thunks or business hooks, never from components. |
| Persistence | `store/` | The store; add `redux-persist` here only when something must survive a reload | |

`models/` in a feature holds its TypeScript types (request and response DTOs mirroring the backend records).

## Folder layout

Routes and features follow the information architecture of a peer-to-peer car rental marketplace
(the guest flow search → car → checkout → trip, plus a host side). Every folder is an empty placeholder
until the feature is built; a route goes live when it gets a `page.tsx`.

```
src/
├── app/
│   ├── layout.tsx                 # Fonts, <AppProviders>
│   ├── page.tsx                   # Home: hero search (where, from, until)
│   ├── globals.css                # Midnight Pink theme (design system source of truth)
│   ├── (marketing)/
│   │   ├── how-it-works/
│   │   ├── list-your-car/         # "Become a host" landing
│   │   └── help/
│   ├── (auth)/
│   │   ├── login/  signup/  forgot-password/
│   ├── (guest)/
│   │   ├── search/                # Results list + map with price pins, filters, sort
│   │   ├── cars/[carId]/          # Car page: photos, dates, location, price, host, features, reviews, policies
│   │   ├── checkout/[carId]/      # Trip summary, protection plan, extras, payment, driver verification
│   │   ├── trips/                 # Upcoming and past trips
│   │   ├── trips/[tripId]/        # Trip details, check-in/check-out photos, modify, cancel
│   │   └── favorites/
│   ├── (account)/
│   │   ├── inbox/  inbox/[conversationId]/
│   │   └── account/ profile/ verification/ payment-methods/ notifications/ transactions/
│   ├── profiles/[userId]/         # Public profile of a host or guest, with reviews
│   └── host/                      # Host dashboard (own layout with sidebar)
│       ├── vehicles/              # My cars
│       ├── vehicles/new/          # Multi-step listing flow: car details, photos, pricing, availability
│       ├── vehicles/[carId]/      # Manage a car: details, photos, pricing, availability, delivery
│       ├── trips/  trips/[tripId]/
│       ├── calendar/
│       ├── earnings/
│       ├── performance/
│       └── reviews/
├── features/                      # One folder per domain, each with components/ hooks/ store/ api/ models/
│   ├── accounts/                  # Auth, profile, driver verification   (backend: accounts)
│   ├── listing/                   # Cars, photos, pricing, availability    (backend: listing)
│   ├── search/                    # Search bar, filters, results, map
│   ├── booking/                   # Checkout, trips, check-in/out          (backend: booking)
│   ├── messaging/                 # Inbox and trip conversations
│   ├── reviews/                   # Ratings and reviews of cars, hosts, guests
│   ├── favorites/                 # Saved cars
│   ├── payments/                  # Payment methods, transactions, payouts
│   └── hosting/                   # Host dashboard: earnings, performance, calendar
├── components/
│   ├── ui/                        # shadcn/ui components, restyled for Midnight Pink
│   ├── layout/                    # Header, footer, host sidebar (placeholder)
│   └── providers/                 # AppProviders, StoreProvider, ThemeProvider
├── store/                         # makeStore, rootReducer, typed hooks
├── hooks/                         # Generic hooks (use-mobile from shadcn)
└── lib/                           # utils.ts (cn)
```

When a feature needs them, add: `src/lib/api/` (the shared HTTP client), `src/models/` (shared types such as `ApiError`, `Page`), `src/config/` (env access).

## Rules

- **Feature boundaries.** Import another feature only through its `index.ts` (`@/features/listing`), never its internals. Inside a feature use relative imports. ESLint enforces this.
- **No API calls in components.** ESLint blocks `axios`, `@/lib/api/*` and `api/` imports in component files.
- **Redux.** Use `useAppDispatch`/`useAppSelector` from `@/store/hooks`. One slice per feature, registered in `store/rootReducer.ts` under the feature's name (it is a placeholder until the first slice). The store is created per request/tab by `makeStore`; never export a store singleton.
- **Server state vs client state.** Data that must be shared across screens or survive navigation goes in the store through thunks. Data a single screen uses once may be loaded by a business hook calling the api/ service directly.
- **Errors.** Failed requests should reject with one shared `ApiError` type; thunks use `rejectWithValue`.
- **Server and client components.** Pages and layouts are server components by default. Add `"use client"` only to components that need state, effects, Redux or browser APIs.
- **Naming.** Components `PascalCase.tsx`; hooks `useCamelCase.ts`; slices `<feature>Slice.ts`; thunks `<feature>Thunks.ts`; selectors `<feature>Selectors.ts`; services `<feature>Api.ts`; types `PascalCase.ts`, one per file, named like the backend record.
- **Styling.** Tailwind utilities with the design system's semantic colours (`bg-primary`, `text-muted-foreground`, `bg-success-soft`...). No hex values in components. Rules in `design-system/README.md`.
- **shadcn/ui.** Components live in `src/components/ui` and are already restyled for the design system (sizes, radius, shadows, extra `Badge`/`Alert`/`Button` variants; changes are marked `Midnight Pink`). Add more with `npx shadcn@latest add <name>`, then align them the same way.
