import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { KcPage } from "./kc.gen";
import { applyPageClasses } from "./login/flow";
import "./index.css";

// To work on a page with `npm run dev`, uncomment this block and pick the page and realm.
// import { getKcContextMock } from "./login/KcPageStory";
// if (import.meta.env.DEV) {
//   window.kcContext = getKcContextMock({ pageId: "login.ftl", overrides: { realm: { name: "renters" } } });
// }

if (window.kcContext) {
  // Host pages use the host colours (see .mode-host in index.css); light or dark follows the app's setting.
  applyPageClasses(window.kcContext.realm.name);
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>{window.kcContext ? <KcPage kcContext={window.kcContext} /> : <h1>No Keycloak context</h1>}</StrictMode>,
);
