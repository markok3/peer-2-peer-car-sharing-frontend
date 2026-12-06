import { useEffect } from "react";
import { CarFront, RotateCcw } from "lucide-react";
import type { TemplateProps } from "keycloakify/login/TemplateProps";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import type { I18n } from "./i18n";
import type { KcContext } from "./KcContext";
import { sideOf } from "./side";

const SIDE_LABEL = { renter: "Renter account", host: "Host portal", staff: "Back office" } as const;
const MESSAGE_VARIANT = { success: "success", warning: "warning", error: "error", info: "info" } as const;

/**
 * Frame for every Keycloak page except login and sign-up (which use AuthShell): password reset, update password,
 * verify email, errors, logout confirmation... A shadcn Card in the same colours, so no page looks like Keycloak.
 */
export default function Template(props: TemplateProps<KcContext, I18n>) {
  const { kcContext, i18n, children, headerNode, infoNode, displayInfo = false, displayMessage = true, documentTitle } = props;
  const { msgStr } = i18n;
  const side = sideOf(kcContext.realm.name);
  const { message, isAppInitiatedAction, auth, url } = kcContext;

  useEffect(() => {
    document.title = documentTitle ?? msgStr("loginTitle", "Carlo");
  }, [documentTitle, msgStr]);

  return (
    <div className="flex min-h-dvh items-center justify-center bg-muted p-4 sm:p-8">
      <Card className="w-full max-w-md shadow-(--elevation-lg)">
        <CardHeader className="gap-4">
          <div className="flex items-center justify-between gap-3">
            <a href={kcContext.properties.CARSHARING_APP_URL || "/"} className="flex items-center gap-2">
              <span className="flex size-9 items-center justify-center rounded-md bg-brand text-brand-foreground">
                <CarFront className="size-5" />
              </span>
              <span className="text-h4 font-bold tracking-tight">Carlo</span>
            </a>
            <Badge variant="primary-soft">{SIDE_LABEL[side]}</Badge>
          </div>
          <CardTitle className="text-h3">{headerNode}</CardTitle>
          {auth?.showUsername && auth.attemptedUsername && (
            <CardDescription className="flex items-center justify-between gap-2">
              <span className="truncate">{auth.attemptedUsername}</span>
              <a href={url.loginRestartFlowUrl} className="inline-flex items-center gap-1 text-primary hover:underline">
                <RotateCcw className="size-3.5" />
                Start over
              </a>
            </CardDescription>
          )}
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          {displayMessage && message && (message.type !== "warning" || !isAppInitiatedAction) && (
            <Alert variant={MESSAGE_VARIANT[message.type]}>
              <AlertDescription>
                <span dangerouslySetInnerHTML={{ __html: message.summary }} />
              </AlertDescription>
            </Alert>
          )}
          {children}
        </CardContent>
        {displayInfo && infoNode && <CardFooter className="text-sm text-muted-foreground">{infoNode}</CardFooter>}
      </Card>
    </div>
  );
}
