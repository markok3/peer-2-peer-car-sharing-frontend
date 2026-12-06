// Auth.js endpoints: /api/auth/signin, /api/auth/callback/keycloak-renter, /api/auth/callback/keycloak-host, ...
import { handlers } from "@/auth";

export const { GET, POST } = handlers;
