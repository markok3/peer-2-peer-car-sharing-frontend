# Car sharing frontend: project rules

Next.js (App Router) + TypeScript + Tailwind CSS v4 + shadcn/ui + Redux Toolkit.
The backend is the Spring Modulith app in `../peer-2-peer-car-sharing` (modules `renters`, `hosts`, `listing`, `booking`).
Login is Keycloak (realms `renters` and `hosts`) through Auth.js / NextAuth v5; see "Auth" below. Staff (realm `staff`)
work in the separate staff console `../peer-2-peer-car-sharing-staff` (port 3001), not in this app.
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
│   ├── globals.css                # Midnight Pink theme (design system source of truth), .mode-host colours
│   ├── api/auth/[...nextauth]/    # Auth.js routes (Keycloak callbacks)
│   ├── (renter)/                  # RENTER SIDE: the public site and the renter's own pages (SiteHeader)
│   │   ├── page.tsx               # Home: hero search (where, from, until)
│   │   ├── (marketing)/           # Information pages with SiteHeader/SiteFooter (layout.tsx); see "Information pages"
│   │   ├── (auth)/                # login/ and signup/ are route handlers that start the Keycloak login; forgot-password/
│   │   ├── (guest)/
│   │   │   ├── search/            # Results list + map with price pins, filters, sort
│   │   │   ├── cars/[carId]/      # Car page: photos, dates, location, price, host, features, reviews, policies
│   │   │   ├── checkout/[carId]/  # Trip summary, protection plan, extras, payment, driver verification (renter login)
│   │   │   └── trips/  trips/[tripId]/   # Upcoming and past trips (renter login); trips/[tripId]/check-in, check-out
│   │   ├── (account)/             # inbox/, favourites/, account/ profile/ verification/ payment-methods/ ... (renter login)
│   │   └── profiles/[userId]/     # Public profile of a host or guest, with reviews
│   └── host/                      # HOST PORTAL: separate login, own layout, host colours
│       ├── (auth)/                # login/ and signup/ route handlers (hosts realm)
│       └── (portal)/              # layout.tsx: sidebar (HostSidebar), class mode-host; every page needs a host login
│           ├── page.tsx           # Dashboard
│           ├── vehicles/  vehicles/new/  vehicles/[carId]/
│           ├── trips/  trips/[tripId]/
│           └── calendar/  earnings/  performance/  reviews/
├── auth.ts                        # NextAuth config: one Keycloak provider per realm, jwt/session callbacks
├── proxy.ts                       # Runs before every page: refreshes the token, guards /host/** and renter pages
├── features/                      # One folder per domain, each with components/ hooks/ store/ api/ models/
│   ├── auth/                      # Login plumbing shared by both sides: startLogin, logOut, getCurrentAccount
│   ├── renters/                   # Renter side: account menu, RenterAccount   (backend: renters)
│   ├── hosts/                     # Host portal: sidebar, account menu, HostAccount, host promo (backend: hosts)
│   ├── listing/                   # Cars, photos, pricing, availability    (backend: listing)
│   ├── search/                    # Search bar, filters, results, map
│   ├── booking/                   # Checkout, trips                        (backend: booking)
│   ├── inspections/               # Check-in/out wizard (photos, dashboard, damage) and the car damage register (backend: inspections)
│   ├── messaging/                 # Inbox and trip conversations (support requests join through its slots)
│   ├── reviews/                   # Trip reviews (renter ⇄ host), car page reviews, host's /host/reviews (backend: reviews)
│   ├── favourites/                # Saved cars: the heart, the Favourites page (backend: favourites)
│   ├── payments/                  # Payment methods, paying for trips, refunds
│   ├── claims/                    # Damage claims: host files from a trip, renter accepts or disputes; the Resolution centre lists them (backend: claims)
│   └── balances/                  # Host balance, trip earnings, payout account (Stripe embedded onboarding), payouts
├── components/
│   ├── ui/                        # shadcn/ui components, restyled for Midnight Pink
│   ├── layout/                    # SiteHeader (renter side), SiteFooter, BrandLogo, ThemeToggle
│   ├── inbox/                     # MessagesInbox: messaging's inbox with support's requests (both inbox layouts)
│   └── providers/                 # AppProviders, StoreProvider, ThemeProvider
├── config/                        # env.ts, serverEnv.ts (server-only Keycloak settings), authRoutes.ts, site.ts
├── lib/
│   ├── api/httpClient.ts          # fetch wrapper: base URL, Bearer token, ApiError
│   └── auth/                      # keycloak.ts (realms), refreshAccessToken.ts, sessionCookie.ts, linkLogin.ts
├── models/                        # Shared types (ApiError)
├── store/                         # makeStore, rootReducer, typed hooks
├── types/next-auth.d.ts           # Session and JWT fields
└── hooks/                         # Generic hooks (use-mobile from shadcn)

keycloak-theme/                    # Separate Vite project: the Keycloak login theme (see "Auth")
```


## Rules

- **Feature boundaries.** Import another feature only through its `index.ts` (`@/features/listing`), never its internals. Inside a feature use relative imports. ESLint enforces this.
- **Which features a feature may import** is declared in `featureDependencies` in `eslint.config.mjs` (like a backend module's `allowedDependencies`), and ESLint refuses anything else. Most features import none or only the shared `auth` and `media`; `booking` (checkout, trip page), `search` (cards with the save button) and `dashboard` put other features together. Everywhere else features meet **on the page**: a feature leaves slots (props taking a `ReactNode` or a render function) and the page fills them with other features' parts. When the page is a server component and a slot needs a function, the page renders a small client composer in the route's `_components/` folder: `app/(renter)/(guest)/cars/[carId]/_components/CarPageContent.tsx` puts the booking box, save button, reviews and known damage into listing's `CarDetails`; `app/host/(portal)/vehicles/[carId]/setup/_components/VehicleSetupWizard.tsx` hands the hosts feature's account (`HostOnboarding`, a type listing owns, like a caller-owned port) and host steps to `ListingWizard`. When two features need the same data shape, each keeps its own type (`listing`'s `CarBookingTerms`, `booking`'s `BookableCar`) and TypeScript matches them by shape. A new entry in `featureDependencies` is a design decision, not a lint fix.
- **Server-only parts of a feature** (components that read the session with `server-only`, such as `HostSidebar`) are exported from the feature's `server.ts` (`@/features/hosts/server`), not from `index.ts`: client code imports `index.ts`, and one server-only module in it breaks the build. ESLint allows `@/features/<name>/server`.
- **Calling the API.** `api/` files are `"use server"` server actions built on `lib/api/serverApi.ts` (`callApi`), which adds the access token on the server and returns `ApiResult<T>`; tokens never reach the browser. Public endpoints (search, browse) use `callPublicApi`, which sends no token, so visitors need no login. The browser runs server actions one at a time, so a screen that needs several calls gets one server action that fans out on the server (`getHomeCollections`). Thunks `unwrap` it and `rejectWithValue` the `ApiError`. Components → hooks → thunks → api.
- **Forms: React Hook Form + zod + shadcn Field.** Every form uses `useForm` with `zodResolver(schema)` (schemas in the feature's `schemas/` folder, messages written for the user) and renders each input through `Controller` inside shadcn's `Field`, with `data-invalid`/`aria-invalid` and `<FieldError errors={[fieldState.error]} />` under the field (the shadcn "Forms / React Hook Form" pattern; no hand-built inputs). The form and its submit live in the step's hook (`form`, `onSubmit = form.handleSubmit(...)`), the component only renders. Submit buttons are never disabled for validation: pressing them shows the errors (they are disabled only while saving). API validation errors go to the fields with `applyServerErrors(form, error)` from `lib/forms`.
- **No API calls in components.** ESLint blocks `axios`, `@/lib/api/*` and `api/` imports in component files.
- **Redux.** Use `useAppDispatch`/`useAppSelector` from `@/store/hooks`. One slice per feature, registered in `store/rootReducer.ts` under the feature's name (it is a placeholder until the first slice). The store is created per request/tab by `makeStore`; never export a store singleton.
- **Server state vs client state.** Data that must be shared across screens or survive navigation goes in the store through thunks. Data a single screen uses once may be loaded by a business hook calling the api/ service directly.
- **Errors.** Failed requests should reject with one shared `ApiError` type; thunks use `rejectWithValue`.
- **Server and client components.** Pages and layouts are server components by default. Add `"use client"` only to components that need state, effects, Redux or browser APIs.
- **Naming.** Components `PascalCase.tsx`; hooks `useCamelCase.ts`; slices `<feature>Slice.ts`; thunks `<feature>Thunks.ts`; selectors `<feature>Selectors.ts`; services `<feature>Api.ts`; types `PascalCase.ts`, one per file, named like the backend record.
- **Styling.** Tailwind utilities with the design system's semantic colours (`bg-primary`, `text-muted-foreground`, `bg-success-soft`...). No hex values in components. Rules in `design-system/README.md`.
- **shadcn/ui.** Components live in `src/components/ui` and are already restyled for the design system (sizes, radius, shadows, extra `Badge`/`Alert`/`Button` variants; changes are marked `Midnight Pink`). Add more with `npx shadcn@latest add <name>`, then align them the same way.

## Auth

- **Two sides, two logins.** Renters and hosts are separate Keycloak realms with separate accounts (backend modules
  `renters` and `hosts`), and separate areas of this app: `app/(renter)` and `app/host`. One browser session is
  exactly one kind (`session.accountKind`). Never mix renter and host UI in one page.
- **No login form in the app.** `/login`, `/signup` (renter, or `?as=host`) and `/host/login`, `/host/signup` are
  route handlers that call `startLogin`, which redirects to Keycloak (code flow + PKCE). Link to them with a plain
  `<a>`, not `<Link>`, so they are never prefetched.
- **Keycloak lives under the app's origin.** `next.config.ts` rewrites `/auth/*` to Keycloak (`KEYCLOAK_INTERNAL_URL`,
  http://localhost:8180/auth), and Keycloak's hostname is http://localhost:3000/auth. So the login pages have the
  app's URL and cookies, and that URL is the tokens' issuer (`KEYCLOAK_URL`). Server-side calls to Keycloak
  (discovery, code exchange, refresh) go straight to it through `keycloakFetch` / `toInternalUrl` in
  `lib/auth/keycloak.ts`. `proxy.ts` skips `/auth`.
- **The login page is `keycloak-theme/`** (Keycloakify, Vite, shadcn): the renter/host double slider. Switching side
  or Log in / Sign up does not reload: `keycloak-theme/src/login/flow.ts` fetches `/login?as=...` (or `/signup`) in the
  background (a new login request for the other realm, same origin), reads that page's kcContext and swaps it in while
  the panel slides. If that cannot work (Keycloak opened on 8180 directly, an error), it falls back to navigating.
  Keep its `src/index.css` tokens in sync with `src/app/globals.css`; it has its own `package.json`, lint and build,
  and is excluded from this app's.
- **Tokens stay on the server.** Access, refresh and id tokens live only in the encrypted httpOnly session cookie.
  Server code reads the session with `getCurrentAccount()` (inside `<Suspense>`, Cache Components) or `auth()`, and
  calls the API with `httpClient(path, { accessToken })`.
- **Refresh:** `proxy.ts` refreshes the access token before it expires and writes the new cookie to the response and
  to the request, so the page renders with it. Refresh tokens are single-use, so parallel requests share one refresh
  (`lib/auth/refreshAccessToken.ts`). A failed refresh clears the session.
- **Route guard:** `proxy.ts` sends `/host/**` without a host login to `/host/login`, and trips, checkout, account,
  inbox and favourites without a renter login to `/login`. This only picks the right login; the backend enforces roles and the
  aggregates enforce business rules.
- **Colours:** the host side uses `.mode-host` (sky blue primary) on the portal layout and the login theme.
- Env: `AUTH_SECRET`, `AUTH_URL`, `KEYCLOAK_URL`, `KEYCLOAK_INTERNAL_URL`, `KEYCLOAK_CLIENT_ID`, `KEYCLOAK_RENTERS_CLIENT_SECRET`,
  `KEYCLOAK_HOSTS_CLIENT_SECRET` (see `.env.example`).

## Loading states

- **Car loaders** (`components/ui/spinner.tsx`, keyframes in `globals.css`): `Spinner` is shadcn's Spinner drawn as a car driving round a dashed track, in the text colour, for buttons and inline states (`{busy && <Spinner />}`). `PageSpinner` is the large one, a car in the brand colour (pink, sky blue under `.mode-host`) that rolls in and drives away, with a label (`<PageSpinner label="Finding cars in this area" />`), for full-page and big loading areas: `app/(renter)/loading.tsx`, `app/host/(portal)/loading.tsx` (inside the portal layout) and the map during the first search. Both stand still under `prefers-reduced-motion` and keep `role="status"`.
- **Skeletons**: every screen that loads data shows shadcn `Skeleton`s shaped like the content, never a bare block: `CarCardSkeleton` (`variant` like `CarCard`), `CarDetailsSkeleton`, `SearchResultsSkeleton`, `MyListingsSkeleton`, `StartListingSkeleton`, `ListingWizardSkeleton`, the host sidebar's nav and account placeholders, and in booking `BookingSkeletons.tsx` (`TripListSkeleton`, `TripViewSkeleton`, `CheckoutSkeleton`, `HostCalendarSkeleton`, `CalendarMonthsSkeleton`). The same skeleton is the page's `<Suspense fallback>` and the component's own loading state, so the page does not change shape twice. New screens add a skeleton next to the component.
- Screenshots: `docs/screenshots/loading-states-v1/`.

## List your car (host portal)

Turo-style, resumable wizard: `/host/vehicles` (My cars: status, continue setup, pause, resume), `/host/vehicles/new` (continue or start), `/host/vehicles/[carId]/setup?step=<id>` (the wizard). Feature `listing` owns the wizard (`ListingWizard`, `useListingWizard`, `models/WizardStep.ts`) and the car steps; feature `hosts` owns the host steps (profile photo, mobile number, payout; hosts have no driver's license), which hosts who were already active do not see; feature `media` owns uploads (`useImageUpload`). Each step is a `<form>` with `WizardStepHeader`, shadcn fields, `StepError` and `WizardActions` (`src/components/wizard`). Backend design: `../peer-2-peer-car-sharing/docs/listing/listing-wizard-v1-step-by-step.md`.

## Home page cars

The rows under the hero are real public listings. Each hero tab is a filter the backend supports (`features/listing/data/collectionCategories.ts`: All, SUVs, Electric & hybrid, Family). Flow: `useHomeCollections(category)` → thunk `loadHomeCollections` (once per tab, kept in `listing.home`, again only after a failure) → server action `getHomeCollections` (`GET /api/v1/listings/browse` newest and cheapest, `GET /api/v1/listings/cities` and the newest per top city) → `makeSelectHomeCollections` (row titles, drops empty rows and rows that repeat the cars of a row above, `toCarSummary`) → `FeaturedCollections` (skeletons, error with retry, empty state). `toCarSummary` turns a backend listing into a card (delivery from `listing.delivery`); reviews, trips and instant booking stay empty until the backend has them. Car photos skip the Next.js image optimizer: Media serves resized WebP variants.

## Search map

`/search` shows the results next to a Google map (`@vis.gl/react-google-maps`, Maps JavaScript API). Env: `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` (development: a free Maps Demo Key; never commit it) and `NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID` (`DEMO_MAP_ID` in development; price pins are Advanced Markers, which need a Map ID). Settings in `config/map.ts`.
- **Results follow the map.** When the map settles (`idle`), `useResultsMap` reports the area in view; `useCarSearch` calls the listing search (`GET /v1/listings/search`, centre plus a radius reaching the view's corners, at most 200 km) and keeps the cars inside the view's bounds. Every pan or zoom searches again.
- **Where:** `/search?location=...` is looked up with Nominatim (`search/api/geocodingApi.ts`) and the map fits that place; nothing typed or not found: the default place (Skopje).
- **Pins and cards are linked:** hovering one highlights the other; clicking a pin opens a popup with the car's card next to it (kept inside the map) and scrolls its card in the list into view; clicking the popup card, or the open car's pin again, opens the car page (Airbnb-style). The popup is a `clickable` Advanced Marker, otherwise Google passes its clicks through to the map.
- **Dark mode:** Google applies the colour scheme only when a map is created, so a theme change re-creates the map at the same camera.
- **No API key:** the map area says so, and results still load around the searched place (15 km).

## Car page

`/cars/[carId]` (the link of every car card and map popup) is laid out like Turo's vehicle page and shows only what the
public listing API returns (`GET /v1/listings/{id}`, backend `PublicListingResponse`: no host id, plate, VIN or street
address). Reviews show under Vehicle features (`CarReviewsSection`, feature `reviews`); no trip count or cancellation policy yet. The host shows as "Hosted by" (first name and photo, `PublicListing.host`).
- **Flow:** the page reads the car id and the session (`getCurrentAccount`, inside `<Suspense>`) and renders `CarDetails` → `useCarDetails` → thunk `loadCarDetails` (once per car, kept in `listing.details`) → server action `getPublicListing` → `makeSelectCarDetails` (`toCarDetails`: photos, spec chips, feature groups from `data/featureGroups.ts`, rules of the road, and the `BookableCar` for the booking box). 404 shows "This car isn't available".
- **Layout:** breadcrumb; `CarGallery` (cover photo plus two on large screens, carousel on phones, a Dialog viewer); title, year, body and city, spec chips; then Description, Vehicle features and Rules of the road on the left, and the booking box beside them, sticky on large screens (under the specs on phones).
- **Booking box** (feature `booking`, `TripBookingCard`): price per day, "Book instantly" (sky bolt) or "The host answers requests within 24 hours", trip dates (React Hook Form + zod against the host's notice, shortest/longest trip and the days already taken; taken days are greyed out from the public `GET /v1/car-calendars/{id}/unavailable-periods`, thunk `loadUnavailablePeriods`, kept per car in `booking.unavailable`), total = daily price × days from pick-up to return (as Booking prices it; there is no quote endpoint), pick-up city, distance included. "Continue" opens checkout; a visitor or a host gets "Log in to book" (renter login, back to checkout with the dates).
- Screenshots: `docs/screenshots/car-details-v1/`.

## Booking happy flow (plan v5)

The spec is `../peer-2-peer-car-sharing/docs/booking/booking-happy-flow-v5-implementation-plan-no-host-licence.md`. All screens live in `features/booking` (components → hooks → thunks → `api/bookingApi.ts`, `api/calendarApi.ts`); trips are kept by id in `booking.trips`, so lists and trip pages share them.

- **Driver's license** (feature `renters`, `/account/verification`): `LicenseCheckCard` + `useLicenseCheck` start an automatic check at the ID verification provider (`POST /v1/renters/me/license-checks`, then the browser goes to the provider's `url`) and poll `GET /v1/renters/me` every 4 s for up to 5 minutes while the check is `STARTED` or `IN_REVIEW`. Nobody types license details; there is no staff. Locally the backend's fake provider page has Approve / Ask to retry. `RenterAccountMenu` lives in `features/renters/server.ts` (it reads the session), so the store can import the renters feature.
- **Checkout** (`/checkout/[carId]?start&end`, `CheckoutView`, `useCheckout`): the page loads the car with `getCarBookingTerms` (listing feature, public) and hands it to booking's `CheckoutView`. Left: the trip and the `LicenseCheckCard` (it returns to this checkout); right: the summary and the one primary button, "Book instantly" or "Send request", enabled once the license is verified. Success goes to `/trips/[id]`; "dates taken" offers a link back to the car.
- **Trip page** (`/trips/[id]` and `/host/trips/[id]`, `TripView side="renter" | "host"`): `BookingStatusBadge`, `TripStatusAlert` per status, details, and the actions: the renter's "Start trip" (from the pick-up day) and "End trip" (from the return day), each confirmed in an `AlertDialog`; the host's Accept (`AlertDialog`, names the overlapping requests it declines) and Decline (`DeclineRequestDialog`, RHF + zod, optional message). On phones the actions sit in a bar at the bottom.
- **Ending a trip early** (`EarlyReturnCard` under the trip actions; spec `../peer-2-peer-car-sharing/docs/booking/early-return-v2-refund-on-return.md`, after v1): during the trip the renter picks an earlier return day, today included (`RequestEarlyReturnDialog`, shadcn `Calendar` limited by `earlyReturnWindow`, optional message) and may withdraw it; the host accepts (`AcceptEarlyReturnDialog`: a `Switch` to give money back, amount up to `maxRefundAmount`, message) or declines (`DeclineEarlyReturnDialog`). Both dialogs show the cap with `EarlyReturnRefundSum`: unused days (the full days after the return day, which counts as used) × `refundPerDay`. Accepting only fixes the day: `returnDay(trip)` moves check-out, "End trip" and the in-progress alert to it, and the days and the refund follow only when the trip ends that day (`RETURNED`: the price box shows the booked days and the amount given back); a passed day shows `MISSED`. Schemas in `schemas/earlyReturnSchemas.ts`, thunks in `useTrip().earlyReturn`. Chat notices use `NoticeMessage` icons.
- **Trips lists**: `/trips` (`MyTrips`: Upcoming, Past) and `/host/trips` (`HostTrips`: Requests with a count, Upcoming, In progress, History). A request that asks for some of the same days as another shows "Overlaps with N other requests" (tooltip names them); after answering, the list reloads because accepting declines the overlapping ones.
- **Host calendar** (`/host/calendar?car=<listingId>`, `HostCalendarView`, `useHostCalendar`), laid out like Airbnb's and Turo's host calendars (v2; v1 put a car list, two months and the panel side by side, and the panel ran off the screen): a car `Select` with thumbnails on top (cars from Booking, `GET /v1/host-calendars`), then one month as a grid of large days (`HostCalendarMonth`: shadcn `Calendar` in range mode with its own grid classNames and a `DayButton` built on `CalendarDayButton`; month title, Today and arrows in the card header, `hideNavigation`). Each day shows its number (today in a primary circle) and the daily price on free days; trips, requests and blocks are bars in the booking status colours joined across their days, with the renter's name (or "N requests", or the block's note) where a bar starts and at each week row it continues on (`dayBar` in `models/hostCalendarDays.ts`; on phones the bars are thin and unlabelled). The month loads with the next one, so a range picked across the turn of the month is checked against both. The panel (`HostCalendarSelectionPanel`, a `Card`, not a modal, so a range can be picked with two clicks; beside the month from `xl`, sticky, below it on smaller screens) blocks free days (`BlockDatesForm`, RHF + zod, both ends included), unblocks a block, or links to the trip or requests. "My cars" links to each car's calendar. Screenshots: `docs/screenshots/host-calendar-v2-month-grid/`.
- **Same-day booking (testing)**: `env.sameDayBooking` (`NEXT_PUBLIC_SAME_DAY_BOOKING`, on unless "false") makes `earliestStartDate` today, so the car page and checkout allow trips that start today. It mirrors the backend's `SAME_DAY_BOOKING`; set both to false in production.
- **Booked days and host cancellation**: days a confirmed or under-way trip holds can't be blocked. `useHostCalendar.block` checks the loaded trips first (`tripsHolding`) and, if any are in the way, opens `BookedDaysDialog` (shadcn `Dialog` + `Item`) instead of blocking; a 422 "is booked from" from the API (a trip outside the loaded months) opens it too. Each trip there links to its page and, before pick-up, to `/host/trips/[id]?cancel=1`, which opens `CancelTripDialog` (RHF + zod, `RadioGroup` reason + optional message; `POST /v1/bookings/{id}/cancellation` with `{ reason, message }`). The renter is emailed, the days free up, and `TripStatusAlert` shows who cancelled and why. The calendar panel for a booked day offers the same "Cancel trip" link. Past days that are free or only blocked can't be picked on the host calendar (`isPastFreeOrBlocked`); past trips stay clickable. The block form's date pickers sit one per row, since the panel is narrow. Blocking days that open requests ask for asks first (`PendingRequestsDialog`, an `AlertDialog` listing them): only after "Block and decline" does the block go through, and the backend then declines those requests (`DATES_TAKEN`, the renters are emailed). `HostCalendar.blocks` from the API are active blocks only (unblocking used to keep showing them; fixed in the backend mapper).
- **Status colours** (`BookingStatusBadge`): Pending warning-soft `Hourglass`, Confirmed info-soft `CalendarCheck`, In progress primary-soft `Car`, Completed success-soft `CircleCheck`, Expired neutral-soft `Clock`, Declined destructive-soft `CircleX`. `Alert` has a `primary` variant for trips in progress. Toasts use shadcn's `sonner` (`Toaster` in `AppProviders`).

## Settings

Renters: `/account` (tabs Profile, Driver's license, Login and security, Notifications, Payments; `app/(renter)/(account)/account/layout.tsx`). Hosts: `/host/settings` (Profile, Login and security, Notifications, Payouts). Each tab is its own page so links like `/account/payment-methods` keep working; `components/settings/SettingsNav` renders shadcn `Tabs` (line variant) as links. Shared pieces live in `components/settings/` (`SettingsSection`, `SettingsCardSkeleton`, `EmailPreferencesFields`); the data and forms stay in their features.
- **Name, email and password are changed in the app** (`account-settings-v1-in-app-identity-changes.md` in the backend's `docs/accounts/`). Keycloak stays the login store, but the backend changes it through its Admin API; the browser only talks to our API. Shared, role-free pieces: `components/settings/NameSettingsCard`, `EmailSettingsCard`, `PasswordSettingsCard`, `EmailConfirmationView`, the hooks in `hooks/useAccountSettingsForms.ts` (`useNameForm`, `useEmailChangeForm`, `usePasswordChangeForm`, `useEmailConfirmation`), the zod schemas in `lib/forms/accountSchemas.ts` and `lib/forms/passwordStrength.ts`. Each feature wires them to its own thunks (`useRenterProfileSettings` / `useHostLoginDetails`, `use{Renter|Host}PasswordSettings`, `use{Renter|Host}EmailConfirmation`).
  - **Name:** inline form, `PUT /v1/{renters|hosts}/me/name`; the server action then renews the NextAuth session (`lib/auth/updateSessionProfile.ts`, `unstable_update`, the `jwt` callback's `trigger === "update"`), so the header shows the new name without a new login.
  - **Email:** the card shows the current email, or the pending one with its expiry, "Resend" (reopens the form with the pending email; needs the password again) and "Cancel". `POST .../me/email-change` (new email + current password) emails a link to the new address and a notice to the old one; nothing changes until the link is opened: `/account/email-confirmation?token=` (renters) or `/host/settings/email-confirmation?token=` (hosts) call `POST .../me/email-change/confirmation`, then renew the session's email. `POST .../me/email-change/cancellation` drops it.
  - **Password** (Login and security tab, `PasswordSettingsCard`): current, new (10 to 128 characters, not the email, as the realms' password policy), confirm, plus a strength hint. `PUT .../me/password` answers 204 and signs out the account's other sessions (the toast says so). A wrong current password comes back as `fieldErrors.currentPassword` (422); after 5 wrong ones in 15 minutes the API answers 429.
  - Server errors land on their fields with `applyServerErrors`; anything else shows in the card's `Alert`.
- **Two-step verification** is still Keycloak's own form: `accountActionPath("two-step", returnTo)` (feature `auth`) links to `/account-actions/two-step`, which starts the application-initiated action `CONFIGURE_TOTP` for the logged-in side; Keycloak shows it in our theme (`keycloak-theme/`) and returns through the normal login callback. `LoginSecurityCard` holds that row.
- **Profile:** renters change name and email (`RenterProfileSettings`); hosts also change the profile photo and mobile number with the same hooks as the "List your car" host steps (`HostProfileSettings`, `HostPhoneSettings`). A mobile number is always saved with the code texted to it (`useMobileNumberStep`: "Send code", then a 6-digit `InputOTP` and "Verify"; there is no switch to skip it). Locally the backend's fake provider texts nothing and every code is `000000`; with Twilio Verify the code is a real text (backend `docs/notifications/notifications-v1-sms-twilio.md`).
- **Notifications:** email switches (`EmailPreferences`: trip updates, tips and offers; account emails always on) saved with `PUT /v1/renters/me/email-preferences` / `PUT /v1/hosts/me/email-preferences`. Hosts also get a "Text messages" card (`HostTextMessageSettings`, `SmsPreferences.tripUpdates`, `PUT /v1/hosts/me/sms-preferences`), switchable only once they have a verified mobile number; renters have no mobile number yet.
- **Close account:** `POST /v1/{renters|hosts}/me/closure` in an `AlertDialog`, then log out. Pages pass the auth feature's `logOut` server action down as a prop, because client code cannot import `@/features/auth` (its index also exports server-only code).

## Payments

Plan: `../peer-2-peer-car-sharing/docs/payments/payments-v3-plan-stripe-checked.md` (earlier: `payments-v1-plan.md`, `payments-v2-plan-host-balances.md`). Built in slices: saved cards (1), paying for trips at checkout (2), refunds of cancelled trips (3), host balances (4), host payouts (5) and disputes (6) work. A call the backend doesn't have yet answers 404, which the slice turns into `"unavailable"` and the screens show as "Payments aren't switched on yet" (`PaymentsUnavailable`).
- Feature `payments`: `PaymentMethodsCard` (saved cards, default, remove with `AlertDialog`, `AddCardDialog`), `TripPaymentsCard` (history), and for checkout `CheckoutPaymentCard` + `useCheckoutCards` ("Pay with": saved cards in a `RadioGroup`, the default chosen, a card added from checkout chosen at once) and `usePayForTrip` (holds the price on the chosen card: `POST /v1/payments/me/trip-authorizations`, 3-D Secure when the bank asks, then `/trip-authorizations/{id}/confirmation`; returns the authorization id). Booking's `useCheckout` pays first, then books with `paymentAuthorizationId`; the price always comes from the backend, the page never sends an amount. Renters cancel a confirmed trip before pick-up with `RenterCancelTripDialog`, which shows `CancellationRefundNote` (`GET /v1/payments/me/bookings/{id}/cancellation-refund`: the backend's refund policy, everything back until 24 hours before pick-up or within an hour of booking, otherwise all but the first day; a host cancellation always pays everything back). Models mirror the in-house API (`/v1/payments/me/payment-methods`, `/card-setups`, `/default-payment-method`, `/payment-methods/{id}/removal`, `/trip-authorizations`, `/trip-payments`, public `/v1/payments/config`).
- Feature `balances` (backend module `balances`, plan v3 section 4): `HostEarningsOverview` on Settings → Payouts (`useHostBalance`, one server action loading `GET /v1/balances/me` and `/v1/balances/me/earnings`): tiles Pending / Available / Paid out, an alert when the host owes money (a refund or lost dispute after a payout) or payouts are paused (`selectPayoutPause`: the backend's `frozenReason`, and `underDispute` while a renter's bank disputes a trip: payouts wait until the bank decides; the host keeps their share whatever it decides, the platform bears lost chargebacks), and a table of trip earnings (price, the platform fee and its percent, what the host earns, status with the release date, or "Disputed" while the earning's `underDispute`). Amounts come from the backend's ledger; the page never computes a fee.
- Payout account (feature `balances`, slice 5): `PayoutAccountSetup` (status card with a badge: Not set up, Not finished, Ready, Needs attention) is on Settings → Payouts (with `showDeposits`) and in the listing wizard's host step "Payout" (`hosts/PayoutStep`, whose Continue unlocks once the host account no longer misses `PAYOUT_ACCOUNT`). `usePayoutAccount` loads `GET /v1/balances/me/payout-account`, opens it once (`PUT`), shows the provider's form, and on exit reads it back (`POST /refresh`, then `onReady` when `READY`). Stripe makes the account ready some seconds after the host submits (about 20 s in testing), so until then the card shows "Checking" and `checkPayoutAccount` reads it back every 3 s for a minute; before this the card stayed "Not finished" and the wizard's Continue stayed off, which looked like Stripe's last Confirm did nothing. The host never types bank or identity details into our page: `provider/` holds the only code that imports the provider SDK, chosen by the account's `provider` (`STRIPE`: `@stripe/connect-js` + `@stripe/react-connect-js` embedded components `ConnectAccountOnboarding`, `ConnectNotificationBanner`, `ConnectPayouts`, with the Midnight Pink appearance and Onest in `provider/stripe/connectAppearance.ts`, following light/dark; `FAKE`: a "Finish test setup" button). Stripe's session secret comes from `POST /v1/balances/me/payout-account/onboarding-session` each time Stripe asks and is never stored. Needs `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`; without it the Stripe form shows an error alert. `HostPayoutsCard` lists `GET /v1/balances/me/payouts` (amount, trip, status On its way / Sent / Delayed / Paid what you owed, date).
- **The provider is hidden in `features/payments/provider/`**, the only folder that may import a payment provider's SDK. Components and hooks use `CardFieldsProvider`, `CardFields` and `useCardFields()` (contract in `cardFieldsContract.ts`) and `authenticatePayment()` for 3-D Secure of a hold (contract in `paymentAuthenticationContract.ts`). `CardFields` picks `provider/stripe` (Stripe's Payment Element, deferred setup mode, cards only, Appearance API from the Midnight Pink tokens) when `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` is set and `/v1/payments/config` says `stripe`, otherwise `provider/fake` (test cards 4242 4242 4242 4242 accepted, 4000 0000 0000 0002 declined; the number never goes to our backend). Stripe.js is loaded once (`provider/stripe/stripeClient.ts`); 3-D Secure of a hold uses `stripe.handleNextAction`. The card dialog turns non-modal while 3-D Secure runs (Radix's focus trap blocks the bank's iframe otherwise; learned in allchat). No Stripe names in models, API paths or copy: users read "our payment provider".
- `useAddCard` keeps a setup the bank already confirmed, so retrying after a server error never saves the same card twice.

## Favourites

Renters save cars with the heart, like Turo and Airbnb. Backend module `favourites` (`GET /v1/favourites`, `GET /v1/favourites/listing-ids`, `PUT|DELETE /v1/favourites/{listingId}`, renters only); design: `../peer-2-peer-car-sharing/docs/favourites/favourites-v1-saved-cars.md`.
- **The heart** is `FavouriteButton` (`listingId`, `label`), on `CarCard` (home rows, search results and the map popup) and `CarGallery` (car page). `useFavouriteButton` → thunks `saveFavourite` / `removeFavourite` → server actions in `api/favouritesApi.ts`. Optimistic: the slice flips `saved[listingId]` on `pending` and flips it back on `rejected` (only if no newer toggle of that car was sent, `latestRequest`), with a toast saying why (for example the host paused the car).
- **Who is looking:** `useSavedFavourites` dispatches `loadSavedFavourites` once per page load (thunk `condition`); the server action reads the session and asks the API only for a renter. A visitor's tap opens `FavouriteLoginDialog` (Log in / Sign up, back to the same page); the car is remembered in `sessionStorage` (`lib/pendingSave.ts`) and saved once the renter is back. A host gets "Favourites are for renters" with "Log in as a renter".
- **Page** `/favourites` (renter login, `proxy.ts`): `FavouritesView` with `FavouritesSkeleton`, empty state and retry. `FavouriteCard` shows the backend's copy of the car (name, cover thumbnail, city, price per day); paused cars say "Not available right now", delisted ones "No longer listed", both dimmed and without a link. Removing shows a toast with Undo; removed cars stay in `favourites.list` and are hidden through `saved`, so Undo brings them back in place. "Favourites" in the renter menu and the header heart link here.
- Screenshots: `docs/screenshots/favourites-v1/`.

- **Car damage register** (`damage-register-v1-plan.md` in the backend's `docs/inspections/`). Renters tick the car's known damage that is still there and add new damage (each with its own photos and note) in the inspection's damage step; new damage enters the car's register when the inspection is completed. The car page shows the known damage (`KnownDamageSection`), the host sees the register at `/host/vehicles/[carId]/damage` (`CarDamageRegister`) and marks damage as repaired, which keeps it in the history (never deleted). Photos are downscaled in the browser before upload (`lib/images/downscaleImage.ts`, longest edge 2560px); Media still makes the thumbnail and the larger sizes.

## Messaging (renter and host chat)

Plans: `../peer-2-peer-car-sharing/docs/messaging/messaging-v1-plan.md`, then `messaging-v2-photos-and-live-new-chats.md` (photos, live everywhere). One chat per renter and host pair, opened by the backend when a booking is requested or confirmed; the platform's notices about that pair's trips show inside it. Renters: `/inbox` (and `/inbox?with={hostId}` from a trip); hosts: `/host/messages`. Both use `MessagingLayout` (list left, open chat right, one at a time on phones), through `components/inbox/MessagesInbox.tsx`, which adds support requests to the list (`section` slot, filters All / Trips / Support) and "Contact support" to its header (see Support).
- **Live on every page (v2):** `MessagingLive` (mounted by the host portal layout and, for renter logins, by `RenterAccountMenu`) keeps the connection open and the inbox loaded on every page, so a booking's new conversation and new messages arrive wherever the user is: sonner toasts ("New conversation with …", or the counterpart's message when that chat is not open, with an "Open" action), unread badges (`useUnreadMessages`: host sidebar's Messages, renter menu's Inbox and a dot on the menu button). One connection per tab (`api/realtimeConnection.ts`: reference-counted, closed 5 s after the last listener, so page changes don't reconnect). Store-backed parts render as the server did until hydrated (`useHydrated`), because `MessagingLive` can fill the store before a streamed part of the page hydrates.
- **Photos (v2):** the composer's photo button, paste or drop uploads JPEG/PNG/WebP at once through the media feature's `useImageUpload("PUBLIC")` (thumbnails with a spinner, remove button, refused ones marked and not sent); Send waits for uploads. A message is text, up to 10 photos, or both (`messageSchema`). `MessagePhotos` shows one photo at its shape or two columns, a skeleton while processing (pushed `MESSAGE_UPDATED` fills it in), and opens the large variant in a `Dialog`. Photo-only messages preview as "📷 Photo" (`messagePreview`).
- **Real time:** STOMP over WebSocket at `env.realtimeUrl` (`NEXT_PUBLIC_REALTIME_URL`, else derived from the API URL: `/api` becomes `/ws`). The browser never holds the access token, so `useRealtimeMessaging` asks the `getRealtimeTicket` server action for a single-use 30-second ticket before each (re)connect and sends it in the CONNECT `ticket` header. It subscribes only to `/user/queue/messaging` and never sends over the socket: sends, reactions and read markers are REST calls. After a reconnect it refetches the inbox and open chats (`refreshAfterReconnect`), since pushes missed while offline are not replayed.
- **Store:** `messaging` slice. Sends and reactions are optimistic (pending bubble with retry and discard; reactions roll back on failure). Pushed messages are deduplicated by id. Read markers only move forward.
- **Scrolling** (`useChatScroll`, after allchat's `useChatScrollAndPagination`): starts at the newest message, loads the previous 30 when the top sentinel is near, keeps the first visible row still while a page is added (`data-chat-key` anchor), follows new messages only when the bottom is on screen or the message is mine, and stays pinned when rows grow. The scroll-to-bottom button shows the unread count. Messages are marked read when the bottom is visible and the tab is visible.
- **Bubbles:** mine in `bg-primary`, theirs in `bg-muted`; time and ticks (`Check` sent, `CheckCheck` in primary when read) only under the last message of a same-minute burst. Reactions: one per person, six emojis (`models/reactions.ts`), picker in a `Popover`; `MessagingLayout` provides the `TooltipProvider`.
- Presence is the green `AvatarBadge` and "Online / Last seen" in the header, pushed by the server.
- **Avatars:** `ParticipantAvatar` shows the counterpart's photo (`Participant.photoUrl`, hosts only) or initials in the list and header; their first message of a burst has a small one beside it (`MessageBubble` `sender`).

## Profile photos (avatars)

Backend design: `../peer-2-peer-car-sharing/docs/accounts/host-profile-photos-v1-public-profile-copies.md`. Hosts have a profile photo; renters don't yet. Every person is shown with `components/avatar/PersonAvatar` (shadcn `Avatar` + `AvatarImage` + `AvatarFallback` with initials from `lib/initials.ts`), so a missing or broken photo falls back to initials.
- **Logged-in host:** the thumbnail is kept in the session cookie (`token.picture` → `session.user.image` → `CurrentAccount.photoUrl`): set at login from `PUT /v1/hosts/me` (`linkLogin`) and renewed by `changeProfilePhoto` through `updateSessionProfile({ image })`, so the host portal's sidebar button (`HostAccountMenuButton`) and the site header's menu button (`RenterAccountMenuButton`: photo or initials when logged in, the person icon for visitors) need no API call per page. Sessions from before this change get the photo at the next login.
- **Other people:** car page "Hosted by" (`PublicListing.host`), renter trips (`Booking.hostFirstName`, `hostPhotoUrl` on `TripCard` and `TripView`; hosts see the renter's initials), messaging (`Participant.photoUrl`). Favourites cards show cars only.

## Reviews

Backend module `reviews`; research and plan: `../peer-2-peer-car-sharing/docs/reviews/reviews-v1-research.md`, `reviews-v1-plan.md` (keep later iterations as new `-v2-...` files). Like Airbnb: after a trip ends, the renter reviews the car and host and the host reviews the renter, within 14 days; neither sees the other's review until both have written or the 14 days are over (double-blind).
- **Trip page** (`TripView`, both sides): `TripReviewCard` loads only when the trip is `COMPLETED` (`useTripReview` → thunk `loadTripReview` → `GET /v1/trip-reviews/{bookingId}`; 404 means not reviewable and hides the card). States: write (`CarReviewForm` for the renter: overall stars plus cleanliness, maintenance, communication, convenience, accuracy; `RenterReviewForm` for the host: overall plus communication, cleanliness, rules followed), written and still editable while the period is open, waiting for the other side, published (both reviews shown, `ReviewDetails`), closed. The host replies once to a published car review (`ReplyDialog`, within 30 days).
- **Host trip page:** `RenterReviewsCard` shows what other hosts said about this renter (`GET /v1/renter-reviews?bookingId=`, hosts of that booking only).
- **Car page:** `CarReviewsSection` (public `GET /v1/car-reviews?listingId=&page=`, 6 per page, "Show more"): the car's rating and category averages, the host's rating over all their cars, and the reviews with the host's replies. A rating shows only from 3 reviews, before that "New" (`ratingLabel`).
- **Host portal** `/host/reviews` (`HostReviewsView`, sidebar "Reviews"): the host's rating and every review of their cars, with Reply.
- **Forms:** React Hook Form + zod (`schemas/`), stars with shadcn `ToggleGroup` (`StarRatingInput`); a comment is required (25 characters or more) for 3 stars or fewer, at most 1000 characters; server field errors go through `applyServerErrors`. Emails (the other side reviewed you, reviews published) come from the backend.

## Host dashboard and performance

Backend plan and definitions: `../peer-2-peer-car-sharing/docs/host-portal/host-dashboard-v1-research-and-plan.md`. Feature `dashboard`; the Dashboard is what needs doing now, Performance how the business goes over time.
- **Dashboard** (`/host`, `HostDashboard`, `useHostDashboard`): one server action `getHostDashboard` fans out on the server over the modules' own endpoints (host bookings, my listings, `hosts/me`, balance, payout account, payouts, `earnings-history?months=1`, `host-performance?months=1`, `car-reviews/mine/rating`, and the public damage register of each listed car); only a failure to load the trips fails the page, any other part may be missing. Selectors build: headline tiles (earned this month vs last, trips this month, utilization of the last 30 days, rating: "New" below 3 reviews), "Needs your attention" (requests with the earliest deadline, unread messages from the live messaging store, paused payouts, payout account, host setup, unfinished and paused cars, open damage), the week's pick-ups and returns grouped by day (overdue first), money (pending, available, latest payout, payout account badge) and the cars with their next trip. Reloaded on every visit.
- **Performance** (`/host/performance`, `HostPerformance`, `useHostPerformance`): `ToggleGroup` of 3, 6, 12 months (kept per period in `dashboard.performance`), tiles, shadcn charts (earnings always `chart-1`, utilization `chart-2`), reliability with goals after Turo's All-Star thresholds (acceptance ≥ 90 %, response ≥ 95 %, cancellations ≤ 3 %, response within a few hours; guidance only), trip counts, the rating (all time, reviews' `StarRating` and `CategoryAverages`), and a table by car (earnings joined by listing id).
- Screenshots: `docs/screenshots/host-dashboard-v1/` (from a copy of the local database with demo trips).

## Map locations (autocomplete and pin drop)

Research and plan: `../peer-2-peer-car-sharing/docs/listing/map-location-v1-research-and-plan.md`. Google Maps Platform
with `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` (Maps JavaScript API and Places API (New); a Maps Demo Key covers both for
development); without a key every piece falls back (plain inputs, OpenStreetMap lookups, no maps).
- **Shared pieces** (`components/location/`, hooks in `hooks/`, helpers in `lib/maps/places.ts`): `MapsProvider` (one
  `APIProvider` per map), `PlaceAutocomplete` (shadcn `Input` + `Popover` + `Command`, `usePlaceField` /
  `usePlaceAutocomplete`: Places (New) `AutocompleteSuggestion` with a session token, debounced, `Place.fetchFields` on
  choice; `kind="address"` for street addresses; "Powered by Google" under the list), `LocationPinPicker` (fixed
  centre pin, drag the map, zoom, "Use my location", warning over 1 km from the address; `useLocationPinPicker`),
  `ApproximateAreaMap` (circle drawn as an `AdvancedMarker` sized in metres, `useMapZoom`) and `PickupSpotMap`.
  `useMapColorScheme` gives the light/dark scheme (maps use it as their `key`).
- **Search "Where"**: a chosen suggestion goes to `/search?location=&lat=&lng=&bounds=w,s,e,n`
  (`models/placeSearchParams.ts`); `useSearchPlace` uses it as is and geocodes typed text only.
- **List your car, step Car**: the street field suggests addresses and fills street and city; then "Is the pin in the
  right spot?" (`LocationPinPicker`), required before saving (a looked-up address shows the pin first); editing street
  or city by hand drops the pin. Optional "Pick-up instructions" (`LocationDto.pickupInstructions`).
- **Car page**: "Where you'll pick it up" with the approximate area (`PublicListing.location.radiusMeters`); the API
  never sends the exact spot publicly.
- **Trip page**: `TripPickupSpot` under "Pick-up and return" once confirmed (`Booking.pickupSpot`): map, the host's
  instructions and a Google Maps "Directions" link.

## Information pages (footer links)

Every footer and header link has a page in `app/(renter)/(marketing)/` (layout with `SiteHeader` and `SiteFooter`),
laid out after Turo's and Getaround's equivalents but written for this product: how-it-works (renting and #hosting),
list-your-car ("Become a host", sign-up as a plain `<a>` to `authRoutes.host.signup`), earnings-calculator,
host-tools, insurance-and-protection, trust-and-safety, help (Renting / Hosting `Tabs` of FAQ topics, 112 alert,
contact buttons to `/support/new` and `/host/support/new`), locations, about, team, careers, press, policies, terms,
privacy. Feature `marketing` (no backend, imports no feature) holds the shared pieces, all shadcn compositions:
`MarketingHero`, `MarketingPage`, `MarketingSection`, `IconCardGrid` (optional link per card, `prefetch={false}` since
host links are guarded), `NumberedSteps`, `ChecklistCard`, `FaqAccordion`, `CallToAction`, `LegalDocument` (policies,
terms, privacy: "On this page" list and numbered sections), `CityGrid`, and the `EarningsCalculator` (RHF + zod
`earningsCalculatorSchema`, `useEarningsCalculator`, `estimateEarnings`). Fee and release numbers come from
`marketing/data/hostFees.ts`, which mirrors the backend's `FeePolicy.V1` (20 %) and `balances.release-after` (3 days);
change them together. Copy states only what the app and backend do (cancellation, deposits, claim windows from the
backend's config); company pages (team, careers, press) are example copy to adjust.
- **Service area: North Macedonia only.** `config/serviceArea.ts` lists the cities (with region and a line each) and
  the airports (SKP, OHD). The footer's Locations column, Browse's Cities and Airports tabs (links to
  `/search?location=`, `searchPathFor`) and the Locations page read it, and place lookups are limited to its
  `regionCode`: Nominatim `countrycodes` in `geocodePlace` and `geocodeAddress`, Google Places `includedRegionCodes`
  in `usePlaceAutocomplete`. Never add places outside it.
- Screenshots: `docs/screenshots/marketing-pages-v1/`.

## Delivery (address and airport)

Backend plans: `../peer-2-peer-car-sharing/docs/booking/delivery-v1-research-and-plan.md` (address within a radius),
`delivery-v2-airport-handover.md` (airports) and `delivery-v3-search-reach.md` (search lists cars that come to you). The page never computes a delivery fee: Booking quotes it.
- **Host settings** (`/host/vehicles/[carId]/delivery`, "Delivery" on My cars; feature `listing`: `DeliverySettings`,
  `useDeliverySettings`, `schemas/deliverySettingsSchema.ts`): address delivery (switch, radius `Slider`, base fee, per
  km, free from N days, an example fee) and a switch per airport (fee, handover `RadioGroup`, instructions), saved
  together with `PUT /v1/listings/{id}/delivery`.
- **Car page:** a "Delivery" section and "Delivery available" in the booking box (`BookableCar.delivery`).
- **Search (v3):** the backend also returns cars that come to the searched area: a result's `delivery` (estimate to the
  searched point) becomes `CarSummary.addressDelivery`, its `airport` `CarSummary.airportDelivery`. `CarCard` shows
  photo badges "Delivers to you" / "At SKP" and the fees ("Delivery here · €46 (free from 2 days)", "Skopje
  International Airport · €5"). The pin always stays at the car's own spot; `useCarSearch` keeps such cars listed
  even when that spot is off the map (`isInView`) and sorts "Distance" by `reachKm` (0 when delivered). "Deliver to
  me" sends `delivery=true`. Checkout's quote stays the price.
- **Checkout** (`CheckoutDeliveryCard`, `useDeliveryChoice`, `schemas/deliveryChoiceSchema.ts`): pick-up, deliver to an
  address (`PlaceAutocomplete` kind address, then `LocationPinPicker`; without a Maps key "Check address" uses
  `lib/maps/geocodeAddress.ts`) or one option per airport. Each place is quoted (`getDeliveryQuote`, public); the
  summary adds the delivery line; `usePayForTrip` and `bookCar` send the same `delivery`.
- **Trip page:** `TripDeliverySpot` (address or airport, handover, instructions, map, directions) replaces the pick-up
  spot; the price box shows `tripPriceAmount` and the fee.
- **Check-out:** delivered trips get the wizard step "Where you left it" (`ParkingSpotStep`, `useParkingSpotStep`): pin
  from the phone's position or starting at the delivery place, note, `PARKING` photo (required at airports). The review
  and the host's trip page show it (`InspectionDetails`).

## Support (renters and hosts ask for help)

Plans: `../peer-2-peer-car-sharing/docs/support/support-system-v2-plan-in-app-messaging.md`, then
`support-system-v3-separate-staff-app.md` (staff answer in the separate staff console, not here).
- **In Messages (support v6 slice 4, plan section 7):** requests live in the inbox with the trip chats. Renters open one
  at `/inbox/support/[caseId]`, hosts at `/host/messages/support/[caseId]`; `/support`, `/host/support` and the old
  `/support/[caseId]` / `/host/support/[caseId]` links (emails) redirect there (`redirects()` in `next.config.ts`; a
  case id must be a UUID, so `/support/new` stays a page). Both sides share feature `support`; `SupportSide` picks
  paths and topics (`topicsFor`).
- **How the two features meet:** neither imports the other. `components/inbox/MessagesInbox.tsx` (used by both inbox
  layouts) passes `useSupportInbox(side)` into `MessagingLayout`'s `section` slot (messaging's `InboxSection`: label,
  rows with `lastActivityAt` and a ready `SupportInboxRow`, loading, unread, empty state) and `ContactSupportButton`
  into its `headerAction` slot. `ConversationList` sorts chats and rows together by last activity and filters them
  (All, Trips, Support; `?filter=support` opens on Support and a later link changing it is followed). `MessagingLayout`
  treats any deeper path (`support/<id>`) as an open panel, so phones show one side at a time.
- **Entry points:** "Support" in `RenterAccountMenu` and the host sidebar open Messages with the Support filter;
  "Contact support" in the inbox header, and "Get help with this trip" on both sides' trip page, open the form in a
  `Dialog` (`ContactSupportButton`, the trip attached). Support meets the other features on the page
  (`featureDependencies`: support imports only `reviews`, for the stars): `SiteHeader` fills `RenterAccountMenu`'s
  `supportBadge` slot with `SupportUnreadBadge`, the host portal layout fills `HostSidebar`'s with
  `SupportUnreadSidebarBadge` (requests with an unread reply), and the trip pages fill `TripView`'s `getHelp` slot with
  `GetHelpButton`. Links from other pages and emails (`/host/support/new?listingId=`, `?bookingId=`) use the full-page
  form (`NewCaseView`).
- **New request** (`NewCaseForm` in the dialog and in `NewCaseView`, `useNewCaseForm`, RHF + zod `newCaseSchema`):
  topic, subject and message, with `SafetyNotice` ("In danger? Call 112", and the roadside number from
  `NEXT_PUBLIC_ROADSIDE_PHONE` when set) for urgent topics; the trip or car comes from where it was opened. Once sent
  it opens in Messages.
- **Conversation** (`CasePanel` in the Messages panel, `useCaseThread`), drawn like a trip chat (Marko, 2026-12-08:
  the old look was "out of place"): messaging's `ChatHeader` layout (`SupportAvatar`, subject, status and topic, the
  trip or car as an outline button on the right, on phones at the top of the thread; "Solved" while open), a
  `ScrollArea` with "This is the start of your request" and day `Badge`s (`caseThreadItems`), bubbles like
  `MessageBubble` (`CaseMessageBubble`: support's first reply of a burst with the small `SupportAvatar` and the
  agent's name, time only under a burst's last message) and system lines, the "waiting for your answer" note as
  `NoticeMessage`-style cards (`CaseNotice`). **Photos** both ways (support photos): bubbles show `photos` above the
  text (`CasePhotos`: processing placeholder, large one in a `Dialog`); `CaseReplyBox` takes up to 10 (button or paste,
  `useImageUpload("PUBLIC")` from `media`, so `featureDependencies` allows `support → media`; previews in
  `CaseReplyPhotos`) and a message may be photos only. Older pages by cursor ("Show earlier messages"), `RateCaseCard` (1–5 stars and a comment) once solved, and the message box (`CaseReplyBox`). Solved: "Solved:
  reply to reopen" above the box. Closed: "This case is closed", no box, and "Contact support again" (a new request
  about the same trip or car). Read markers move forward when the thread is shown.
- **No WebSocket:** `usePolling` reloads an open thread every 5 s (not once closed) and the list and badges every
  60 s, only while the tab is visible.
- **Suspended and terminated accounts (support v6):** `RenterAccount` / `HostAccount` carry `restriction`
  (`models/AccountRestriction.ts`: kind, reason, statement, deadline). `SiteHeader` (`RenterRestrictionStrip`, off with
  `restrictionNotice={false}`) and the host portal layout (`HostRestrictionStrip`) show `RestrictedAccountNotice` from
  the server (`getMyRenterRestriction` / `getMyHostRestriction`, renters' and hosts' `server.ts`). The appeal pages
  `/appeal` (in `RENTER_PATHS`) and `/host/appeal` (`AppealView`, `useAppealForm`, zod `appealSchema`) open a case with
  topic `APPEAL`; the "Contact support" form never offers that topic.
- **Cars our team removed (support v6 slice 2):** `ListingStatus` has `REMOVED` and `Listing.removal` (reason,
  statement, when). My cars shows the reason and statement and "Ask us to look again", which opens
  `/host/support/new?listingId=` (a request about that car, `CaseAbout`; the backend accepts only the host's own car);
  the host dashboard lists it as an urgent to-do. A trip our team cancelled (`cancelledBy: "SUPPORT"`, staff-only
  reasons in `cancellationReasons.ts`) says so on both sides' trip page.

## Resolution centre (damage claims v2)

Plan: `../peer-2-peer-car-sharing/docs/claims/damage-claims-v2-resolution-centre-and-payment.md`. Like Airbnb's
Resolution Center: every damage claim of the account in one place, with what to do next.
- **Pages:** `/resolution-centre` (renter, in `RenterAccountMenu` after Favourites) and `/host/resolution-centre` (host
  sidebar after Reviews, `Scale` icon); `/claims` and `/host/claims` redirect there. `ResolutionCentreView` (feature
  `claims`): an "action needed" alert, Open / Closed `Tabs`, an `ItemGroup` of claims (`GET /claims/about-me` for
  renters, `/claims/mine` for hosts) with the stage from `claimStage(claim, side)` (label, badge, next step, the
  action: answer or pay). The claim's page still opens from the trip and leads back to the Resolution centre.
- **Paying:** a claim's `payment` (`ClaimPayment`, from the backend's Payments) is `DUE` once the renter accepted or
  staff approved an amount. The renter pays on the claim's page: the glue `components/claims/RenterClaimView.tsx`
  passes payments' `ClaimPaymentCard` into `ClaimView`'s `renderPayment` slot (claims never imports payments). The card
  reuses the checkout's saved cards (`useCheckoutCards`, `CheckoutPaymentCard`) and `useClaimCharge`
  (`POST /payments/me/claim-charges/{claimId}/payment`, then 3-D Secure with `authenticatePayment` and
  `/confirmation`). Hosts see the payment's stage; their share shows in Earnings as "Damage claim" (`HostEarning.kind`).
- **Unpaid claims (claims v3, `docs/claims/damage-claims-v3-unpaid-claims-collection.md`):** checkout has a required
  checkbox (`booking/schemas/claimTermsSchema.ts`, its own small form in `useCheckout`, submitted before the delivery
  form): the card may be charged for a claim the renter accepts or staff approve if it isn't paid within 7 days; the
  hold request sends `claimChargesConsent: true`. A renter with an overdue claim can't book: checkout shows the
  backend's 422 with "Pay in the Resolution centre". `ClaimPayment` / `ClaimCharge` carry `payBy`, `overdue`,
  `autoChargeAllowed`, `nextAutomaticChargeAt`, `autoAttempts`, `lastFailure`, `escalatedAt`, `coveredAt`:
  `claimStage` shows "Payment due by …", "Overdue" (renter: pay to book again; host: we're collecting it) and, for a
  host paid by the protection fund, "Paid by us"; `ClaimPaymentCard` adds a notice with the due day, the next
  automatic charge and the last failure. Restriction reason `UNPAID_CLAIM` ("a damage claim left unpaid").

## Security deposits (security deposit v1)

Plan: `../peer-2-peer-car-sharing/docs/payments/security-deposit-v1-plan.md`. A hold on the renter's card during the
trip, let go 24 hours after the return unless the host filed a damage claim by then.
- **Host:** "Deposit" on each car in `MyListings` opens `/host/vehicles/{carId}/deposit` (`SecurityDepositSettings`,
  feature `listing`: on/off and an amount, `securityDepositSchema` 50 to 3000 whole euros,
  `PUT /v1/listings/{id}/security-deposit`). Trips already booked keep theirs.
- **Renter before booking:** `PublicListing.securityDeposit` / `CarBookingTerms.securityDeposit` show it in
  `TripBookingCard` and under the total in `CheckoutView` (held, not charged); the consent sentence then also covers
  renewing the hold.
- **Trip page:** `TripView` has a `securityDeposit` slot (rendered when `Booking.securityDepositAmount` is set); the
  app's trip pages put payments' `TripDepositCard` (`side="renter"|"host"`) there. The renter holds it with a saved card
  from the day before pick-up (`useTripDeposit`: `POST /payments/me/trip-deposits/{bookingId}/hold`, 3-D Secure with
  `authenticatePayment`, then `/confirmation`); the backend refuses to start the trip until it is held. Both sides see
  where it stands (held until, kept for a claim, what paid the claim, released).
  The check-in page gets the same card (`TripInspectionView`'s `securityDeposit` slot, only while the trip waits to
  start), so a renter who opens the check-in first holds it there instead of meeting the backend's 422 at the end.
- **Claims:** `ClaimPayment` / `ClaimCharge` carry `fromDeposit` and `due`; `claimStage` and `ClaimPaymentCard` ask only
  for `due` ("Your security deposit paid X"). A host's earning of kind `DEPOSIT` shows as "Damage claim, from the
  deposit".

## Commits and releases (CI/CD)

Design: `../peer-2-peer-car-sharing/docs/architecture/migration-step-12-kubernetes-v7-ci-cd-release-please-and-ghcr.md`.

- **Every commit message is a Conventional Commit** (`commitlint.config.mjs`, checked by `.github/workflows/ci.yml`):
  `feat` releases a minor version, `fix` / `perf` a patch, `feat!:` or a `BREAKING CHANGE:` footer a major; `docs`,
  `chore`, `refactor`, `build`, `ci`, `style`, `test` release nothing. The scope is the feature when it helps
  (`feat(support): photos in replies`). Local merge commits stay `Merge: <what>`.
- **CI** (`ci.yml`, pull requests and pushes to `main`): commit messages, `npm run lint`, `npm run build`.
- **Releases** (`release.yml`): release-please keeps a Release PR with the next version (`package.json`) and
  `CHANGELOG.md` (never edit those by hand); merging it tags `frontend-v<version>`, builds the Dockerfile's image
  `ghcr.io/markok3/carsharing-frontend:<version>` and `:<version>-<short sha>` and commits the second tag to the GitOps
  repository (`environments/local/images.yaml`, global.imageTags.frontend), which Argo CD deploys. "Run workflow" builds
  the current version by hand. The image's `NEXT_PUBLIC_*` build arguments come from the repository's Actions
  variables (`NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`, `NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`,
  optionally the same-day switches and `NEXT_PUBLIC_ROADSIDE_PHONE`); one not set keeps the Dockerfile's default.
