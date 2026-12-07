import type { KcContext } from "./KcContext";
import { sideOf, switchSideUrl } from "./side";
import type { AuthMode } from "./components/AuthShell";

/** Applies a prepared flow: swaps the page in place, or navigates when it cannot. */
export type ApplyFlow = () => void;

/** What the page needs from its parent to show another realm's page without reloading. */
export type ShowKcContext = (kcContext: KcContext, url: string) => void;

/**
 * Prepares the login or sign-up of a side in the background, so switching between renter and host (or between
 * Log in and Sign up) does not reload the page.
 *
 * Each side is its own realm, so the switch still needs a new OpenID Connect login started by the app: GET
 * /login?as=host (or /signup) sets the app's state and PKCE cookies and redirects to the realm, which answers with its
 * login page. Keycloak is served under the app's own origin (localhost:3000/auth, see next.config.ts), so that whole
 * chain can run as one same-origin fetch: the browser keeps every cookie it sets. The page that comes back carries
 * the realm's kcContext (form action with the new session code, links), which replaces the current one.
 *
 * The flow just prepared is the only one the app's cookies match, so the form always posts to the flow of the side
 * that is shown. Whenever this cannot work (Keycloak opened on its own port, a network error, an unexpected page),
 * the returned function falls back to a normal navigation, which is what the switch did before.
 */
export async function prepareFlow(
  kcContext: KcContext,
  to: "renter" | "host",
  mode: AuthMode,
  show: ShowKcContext,
): Promise<ApplyFlow> {
  const url = switchSideUrl(kcContext, to, mode);
  const navigate = () => window.location.assign(url);
  if (new URL(url).origin !== window.location.origin) {
    return navigate;
  }
  try {
    const response = await fetch(url, { credentials: "include", headers: { Accept: "text/html" } });
    if (!response.ok) {
      return navigate;
    }
    // Already logged in to that realm: Keycloak sent the browser straight back to the app.
    if (!new URL(response.url).pathname.includes("/realms/")) {
      return () => window.location.assign(response.url);
    }
    const next = readKcContext(await response.text());
    return next ? () => show(next, response.url) : navigate;
  } catch (error) {
    console.warn("Could not prepare the other login in the background; reloading instead", error);
    return navigate;
  }
}

/**
 * Keycloakify writes the page's kcContext as the first inline script of the page (`const kcContext = ...;
 * window.kcContext = kcContext;`). The script comes from our own Keycloak on our own origin, the same code the
 * browser would run if it loaded the page, so it is evaluated here against a stand-in `window`.
 */
function readKcContext(html: string): KcContext | undefined {
  const page = new DOMParser().parseFromString(html, "text/html");
  const script = Array.from(page.querySelectorAll("script:not([src])")).find((element) =>
    element.textContent?.includes("window.kcContext"),
  );
  if (!script?.textContent) {
    return undefined;
  }
  const target: { kcContext?: KcContext } = {};
  new Function("window", script.textContent)(target);
  return target.kcContext?.themeName === kcContextThemeName() ? target.kcContext : undefined;
}

function kcContextThemeName(): string | undefined {
  return window.kcContext?.themeName;
}

/** Page-wide classes that follow the realm (host colours) and the app's light/dark setting. */
export function applyPageClasses(realmName: string) {
  const root = document.documentElement;
  root.classList.toggle("mode-host", sideOf(realmName) === "host");
  // Served through the app's origin, the page can read the app's own light/dark choice (next-themes keeps it in
  // localStorage "theme"). Opened on Keycloak's own port it cannot, and follows the operating system.
  const choice = readThemeChoice();
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  root.classList.toggle("dark", choice === "dark" || (choice !== "light" && systemDark));
}

function readThemeChoice(): string | null {
  try {
    return window.localStorage.getItem("theme");
  } catch {
    return null;
  }
}
