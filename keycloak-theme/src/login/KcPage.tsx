import { Suspense, lazy, useCallback, useState } from "react";
import type { ClassKey } from "keycloakify/login";
import DefaultPage from "keycloakify/login/DefaultPage";
import { applyPageClasses, type ShowKcContext } from "./flow";
import { FlowProvider } from "./FlowContext";
import { useI18n } from "./i18n";
import type { KcContext } from "./KcContext";
import Template from "./Template";

const UserProfileFormFields = lazy(() => import("keycloakify/login/UserProfileFormFields"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));

/**
 * Login and sign-up are our own pages (the renter/host double slider). Every other Keycloak page keeps Keycloak's
 * markup but renders in our Template with Midnight Pink classes instead of Keycloak's CSS.
 *
 * The kcContext is state: switching between renter and host, or between Log in and Sign up, swaps in the other
 * realm's page without a reload (see flow.ts). The page is keyed by realm and page, so it starts fresh after a swap.
 */
export default function KcPage({ kcContext: initialKcContext }: { kcContext: KcContext }) {
  const [kcContext, setKcContext] = useState(initialKcContext);
  const { i18n } = useI18n({ kcContext });
  const page = `${kcContext.realm.name}:${kcContext.pageId}`;

  const show = useCallback<ShowKcContext>((next, url) => {
    window.kcContext = next;
    applyPageClasses(next.realm.name);
    // Replace, not push: going back to the previous realm's page would restart a flow the app's cookies no longer match.
    window.history.replaceState(null, "", url);
    setKcContext(next);
  }, []);

  return (
    <FlowProvider value={show}>
    <Suspense>
      {(() => {
        switch (kcContext.pageId) {
          case "login.ftl":
            return <Login key={page} kcContext={kcContext} />;
          case "register.ftl":
            return <Register key={page} kcContext={kcContext} i18n={i18n} />;
          default:
            return (
              <DefaultPage
                kcContext={kcContext}
                i18n={i18n}
                classes={classes}
                Template={Template}
                doUseDefaultCss={false}
                UserProfileFormFields={UserProfileFormFields}
                doMakeUserConfirmPassword={true}
              />
            );
        }
      })()}
    </Suspense>
    </FlowProvider>
  );
}

const input =
  "h-10 w-full min-w-0 rounded-md border border-input bg-background px-3 py-2 text-base shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive md:text-sm";
const button =
  "inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md px-4 text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50";

/** Keycloak's class names mapped to the same Tailwind classes as the shadcn components. */
const classes = {
  kcFormGroupClass: "flex flex-col gap-2 mb-4",
  kcLabelWrapperClass: "",
  kcLabelClass: "text-sm font-medium",
  kcInputWrapperClass: "flex flex-col gap-1",
  kcInputClass: input,
  kcInputErrorMessageClass: "text-sm text-destructive",
  kcInputHelperTextBeforeClass: "text-sm text-muted-foreground",
  kcInputHelperTextAfterClass: "text-sm text-muted-foreground",
  kcFormOptionsClass: "",
  kcFormOptionsWrapperClass: "flex justify-end text-sm",
  kcFormSettingClass: "flex items-center justify-between text-sm",
  kcFormButtonsClass: "mt-6 flex flex-col gap-2",
  kcFormButtonsWrapperClass: "flex flex-col gap-2",
  kcButtonClass: button,
  kcButtonPrimaryClass: "bg-primary text-primary-foreground hover:bg-primary/90",
  kcButtonDefaultClass: "border bg-background hover:bg-accent hover:text-accent-foreground",
  kcButtonBlockClass: "w-full",
  kcButtonLargeClass: "h-12 text-base",
  kcCheckboxInputClass: "size-4 accent-primary",
  kcCommonLogoIdP: "size-5",
  kcFormPasswordVisibilityButtonClass: "px-2 text-muted-foreground",
  kcInputGroup: "flex items-center gap-1",
  kcAlertClass: "rounded-lg border px-4 py-3 text-sm",
} satisfies { [key in ClassKey]?: string };
