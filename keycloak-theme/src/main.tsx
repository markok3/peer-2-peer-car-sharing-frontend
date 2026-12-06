import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { KcPage } from "./kc.gen";
import { sideOf } from "./login/side";
import "./index.css";

// To work on a page with `npm run dev`, uncomment this block and pick the page and realm.
// import { getKcContextMock } from "./login/KcPageStory";
// if (import.meta.env.DEV) {
//   window.kcContext = getKcContextMock({ pageId: "login.ftl", overrides: { realm: { name: "renters" } } });
// }

if (window.kcContext) {
  // Host pages use the host colours (see .mode-host in index.css). Dark mode follows the operating system, because
  // Keycloak runs on another origin and cannot read the app's theme setting.
  document.documentElement.classList.toggle("mode-host", sideOf(window.kcContext.realm.name) === "host");
  document.documentElement.classList.toggle("dark", window.matchMedia("(prefers-color-scheme: dark)").matches);
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>{window.kcContext ? <KcPage kcContext={window.kcContext} /> : <h1>No Keycloak context</h1>}</StrictMode>,
);
