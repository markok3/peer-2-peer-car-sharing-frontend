# The web app as a container image, for Kubernetes (chart charts/frontend in the peer-2-peer-car-sharing-gitops repo).
#   docker build -t carsharing/frontend .
# The browser calls the API on the app's own origin (/api), so one image works behind any Ingress that sends
# /api/v1 and /ws to the gateway and /auth to Keycloak. The server's own settings (Keycloak, client secrets, where it
# reaches the gateway) come from the environment at run time; see .env.example.
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# NEXT_PUBLIC_* values are built into the browser's code, so they are build arguments, not run-time settings.
ARG NEXT_PUBLIC_API_BASE_URL=/api
ARG NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=
ARG NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID=DEMO_MAP_ID
ARG NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
ARG NEXT_PUBLIC_SAME_DAY_BOOKING=true
ARG NEXT_PUBLIC_SAME_DAY_RETURN=true
ARG NEXT_PUBLIC_ROADSIDE_PHONE=
ENV NEXT_PUBLIC_API_BASE_URL=$NEXT_PUBLIC_API_BASE_URL \
    NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=$NEXT_PUBLIC_GOOGLE_MAPS_API_KEY \
    NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID=$NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID \
    NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=$NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY \
    NEXT_PUBLIC_SAME_DAY_BOOKING=$NEXT_PUBLIC_SAME_DAY_BOOKING \
    NEXT_PUBLIC_SAME_DAY_RETURN=$NEXT_PUBLIC_SAME_DAY_RETURN \
    NEXT_PUBLIC_ROADSIDE_PHONE=$NEXT_PUBLIC_ROADSIDE_PHONE \
    NEXT_OUTPUT=standalone \
    NEXT_TELEMETRY_DISABLED=1
# The auth route checks its settings when the build loads it; the real ones are given at run time, these placeholders
# exist only for this one command and never reach the image.
RUN KEYCLOAK_RENTERS_CLIENT_SECRET=set-at-run-time KEYCLOAK_HOSTS_CLIENT_SECRET=set-at-run-time \
    AUTH_SECRET=set-at-run-time npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    NEXT_TELEMETRY_DISABLED=1
COPY --from=build --chown=node:node /app/public ./public
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
USER node
EXPOSE 3000
CMD ["node", "server.js"]
