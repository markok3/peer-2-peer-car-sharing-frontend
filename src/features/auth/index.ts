// Public API of the auth feature: Keycloak login for both sides of the app (renter site and host portal).
// The NextAuth config is src/auth.ts, the route guard and token refresh src/proxy.ts, and the login page itself is
// the Keycloak theme in keycloak-theme/.
export { logOut } from "./actions/authActions";
export { LoginSecurityCard } from "./components/LoginSecurityCard";
export { LogOutMenuItem } from "./components/LogOutMenuItem";
export { accountActionPath, type AccountAction } from "./models/AccountAction";
export type { AccountKind } from "./models/AccountKind";
export type { CurrentAccount } from "./models/CurrentAccount";
export { startAccountAction } from "./server/startAccountAction";
export { startLogin } from "./server/startLogin";
export { getCurrentAccount } from "./session/currentAccount";
