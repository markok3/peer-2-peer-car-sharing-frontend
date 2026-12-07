import { useEffect, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, CarFront, KeyRound, ShieldCheck } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { prepareFlow, type ApplyFlow } from "../flow";
import { useShowKcContext } from "../FlowContext";
import type { KcContext } from "../KcContext";
import { switchSideUrl, type Side } from "../side";

export type AuthMode = "login" | "register";

type AuthShellProps = {
  kcContext: KcContext;
  side: Side;
  mode: AuthMode;
  title: string;
  description: string;
  /** Keycloak URLs of the two tabs of this realm. Without registerUrl the "Sign up" tab is hidden. */
  loginUrl: string;
  registerUrl?: string;
  children: ReactNode;
};

/** Duration of the slide in ms; keep in sync with duration-700 below. */
const SLIDE_MS = 650;

const INVITE = {
  renter: {
    to: "host" as const,
    eyebrow: "Own a car?",
    title: "Earn by hosting it",
    text: "Hosts are independent contractors. List your car, set your price and get paid for every trip.",
    button: "Switch to host",
    icon: CarFront,
    // Navy into the theme's sky blue: the colours of the host side.
    background: "from-secondary via-secondary to-highlight",
  },
  host: {
    to: "renter" as const,
    eyebrow: "Need a car?",
    title: "Rent from people near you",
    text: "Book cars from local hosts, for a few hours or a few weeks. Your renter account is separate from hosting.",
    button: "Switch to renter",
    icon: KeyRound,
    // Navy into Midnight Pink: the colours of the renter side.
    background: "from-secondary via-secondary to-chart-1",
  },
};

const SIDE_LABEL: Record<Side, string> = { renter: "Renter account", host: "Host portal", staff: "Back office" };

const MESSAGE_VARIANT = { success: "success", warning: "warning", error: "error", info: "info" } as const;

/**
 * Login and sign-up layout, after the "Diprella Login" double slider by SELECTO (dribbble.com/shots/5311359).
 * The form sits on one half and a coloured panel on the other. The panel invites the other side of the
 * marketplace: clicking it slides the panel across while the other realm's page is prepared in the background
 * (flow.ts), then that page takes over in place, with the panel on the other side. No reload. Renters have the
 * form on the left, hosts on the right. Log in / Sign up switch the same way.
 * On small screens the panel is hidden and a Renter/Host toggle sits above the form.
 */
export function AuthShell({ kcContext, side, mode, title, description, loginUrl, registerUrl, children }: AuthShellProps) {
  const show = useShowKcContext();
  const [switching, setSwitching] = useState(false);
  const [pendingMode, setPendingMode] = useState<AuthMode>();
  const formOnRight = side === "host";
  const invite = side === "staff" ? null : INVITE[side];
  const message = kcContext.message;
  // Field errors are shown under their fields; the summary only repeats them.
  const showMessage = message && !(message.type === "error" && kcContext.messagesPerField.existsError("username", "password", "email", "firstName", "lastName", "password-confirm"));

  // A new page (another realm, or Log in / Sign up) ends any switch in progress.
  useEffect(() => {
    setSwitching(false);
    setPendingMode(undefined);
  }, [kcContext]);

  function prepare(to: "renter" | "host", nextMode: AuthMode): Promise<ApplyFlow> {
    if (!show) {
      return Promise.resolve(() => window.location.assign(switchSideUrl(kcContext, to, nextMode)));
    }
    return prepareFlow(kcContext, to, nextMode, show);
  }

  async function switchSide(to: "renter" | "host") {
    if (to === side || side === "staff" || switching || pendingMode) {
      return;
    }
    setSwitching(true);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const slide = new Promise((resolve) => window.setTimeout(resolve, reduceMotion ? 0 : SLIDE_MS));
    const [apply] = await Promise.all([prepare(to, mode), slide]);
    apply();
  }

  async function switchMode(next: string) {
    const nextMode = next as AuthMode;
    if (nextMode === mode || switching || pendingMode) {
      return;
    }
    if (side === "staff") {
      const url = nextMode === "register" ? registerUrl : loginUrl;
      if (url) {
        window.location.assign(url);
      }
      return;
    }
    setPendingMode(nextMode);
    const apply = await prepare(side, nextMode);
    apply();
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-muted p-4 sm:p-8">
      <div className="relative w-full max-w-5xl overflow-hidden rounded-3xl border bg-card text-card-foreground shadow-(--elevation-xl) md:min-h-[680px]">
        <section
          className={cn(
            "relative z-10 flex flex-col gap-6 p-6 transition-[translate,opacity] duration-700 ease-in-out sm:p-10 md:absolute md:inset-y-0 md:w-1/2 md:justify-center",
            formOnRight ? "md:left-1/2" : "md:left-0",
            switching && "opacity-0",
            switching && (formOnRight ? "md:-translate-x-full" : "md:translate-x-full"),
          )}
        >
          <header className="flex items-center justify-between gap-3">
            <a href={kcContext.properties.CARSHARING_APP_URL || "/"} className="flex items-center gap-2">
              <span className="flex size-9 items-center justify-center rounded-md bg-brand text-brand-foreground">
                <CarFront className="size-5" />
              </span>
              <span className="text-h4 font-bold tracking-tight">Carlo</span>
            </a>
            <Badge variant="primary-soft">{SIDE_LABEL[side]}</Badge>
          </header>

          {invite && (
            <Tabs value={side} onValueChange={(value) => switchSide(value as "renter" | "host")} className="md:hidden">
              <TabsList className="w-full">
                <TabsTrigger value="renter">
                  <KeyRound />
                  Renter
                </TabsTrigger>
                <TabsTrigger value="host">
                  <CarFront />
                  Host
                </TabsTrigger>
              </TabsList>
            </Tabs>
          )}

          <div key={mode} className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="flex flex-col gap-2">
              <h1 className="text-h2">{title}</h1>
              <p className="text-muted-foreground">{description}</p>
            </div>

            {registerUrl && (
              <Tabs value={pendingMode ?? mode} onValueChange={switchMode}>
                <TabsList className="w-full">
                  <TabsTrigger value="login">Log in</TabsTrigger>
                  <TabsTrigger value="register">Sign up</TabsTrigger>
                </TabsList>
              </Tabs>
            )}

            {showMessage && (
              <Alert variant={MESSAGE_VARIANT[message.type]}>
                <AlertDescription>
                  <span dangerouslySetInnerHTML={{ __html: message.summary }} />
                </AlertDescription>
              </Alert>
            )}

            {children}
          </div>
        </section>

        <aside
          aria-hidden={!invite}
          className={cn(
            "absolute inset-y-0 z-20 hidden w-1/2 overflow-hidden bg-linear-to-br text-secondary-foreground transition-[translate] duration-700 ease-in-out md:flex",
            formOnRight ? "left-0" : "left-1/2",
            invite ? invite.background : "from-secondary to-secondary",
            switching && (formOnRight ? "translate-x-full" : "-translate-x-full"),
          )}
        >
          <span className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-white/10" />
          <span className="pointer-events-none absolute -bottom-32 -left-20 size-96 rounded-full bg-white/5" />
          <div className="relative flex flex-1 flex-col items-center justify-center gap-5 px-12 text-center">
            {invite ? (
              <>
                <span className="flex size-14 items-center justify-center rounded-2xl bg-white/15">
                  <invite.icon className="size-7" />
                </span>
                <p className="text-label uppercase tracking-widest text-secondary-foreground/80">{invite.eyebrow}</p>
                <h2 className="text-h1">{invite.title}</h2>
                <p className="max-w-sm text-body-lg text-secondary-foreground/85">{invite.text}</p>
                <Button
                  type="button"
                  size="lg"
                  variant="outline"
                  onClick={() => switchSide(invite.to)}
                  disabled={switching}
                  className="mt-2 rounded-full border-white/70 bg-transparent px-8 text-secondary-foreground hover:bg-white/15 hover:text-secondary-foreground"
                >
                  {formOnRight && <ArrowLeft />}
                  {invite.button}
                  {!formOnRight && <ArrowRight />}
                </Button>
              </>
            ) : (
              <>
                <span className="flex size-14 items-center justify-center rounded-2xl bg-white/15">
                  <ShieldCheck className="size-7" />
                </span>
                <h2 className="text-h1">Back office</h2>
                <p className="max-w-sm text-body-lg text-secondary-foreground/85">
                  For platform staff only. Renters and hosts log in on the main site.
                </p>
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
