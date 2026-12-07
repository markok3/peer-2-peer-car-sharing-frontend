import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import type { KcContext } from "../KcContext";
import { AuthShell } from "../components/AuthShell";
import { FieldError } from "../components/FieldError";
import { PasswordInput } from "../components/PasswordInput";
import { sideOf } from "../side";

type LoginContext = Extract<KcContext, { pageId: "login.ftl" }>;

const COPY = {
  renter: { title: "Welcome back", description: "Log in to book cars and manage your trips." },
  host: { title: "Welcome back, host", description: "Log in to manage your cars, trips and payouts." },
  staff: { title: "Staff login", description: "Answer support cases and help renters and hosts." },
};

/** Keycloak's login.ftl: email and password, posted to Keycloak (the app never sees the password). */
export default function Login({ kcContext }: { kcContext: LoginContext }) {
  const { url, realm, login, messagesPerField, registrationDisabled, usernameHidden } = kcContext;
  const side = sideOf(realm.name);
  const [submitting, setSubmitting] = useState(false);
  const error = messagesPerField.getFirstError("username", "password");

  return (
    <AuthShell
      kcContext={kcContext}
      side={side}
      mode="login"
      title={COPY[side].title}
      description={COPY[side].description}
      loginUrl={url.loginUrl}
      registerUrl={realm.registrationAllowed && !registrationDisabled ? url.registrationUrl : undefined}
    >
      <form
        action={url.loginAction}
        method="post"
        className="flex flex-col gap-5"
        onSubmit={() => setSubmitting(true)}
      >
        {!usernameHidden && (
          <div className="flex flex-col gap-2">
            <Label htmlFor="username">Email</Label>
            <Input
              id="username"
              name="username"
              type="email"
              autoComplete="username"
              autoFocus
              defaultValue={login.username ?? ""}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "login-error" : undefined}
              placeholder="you@example.com"
              required
            />
          </div>
        )}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            {realm.resetPasswordAllowed && (
              <a href={url.loginResetCredentialsUrl} className="text-sm font-medium text-primary hover:underline">
                Forgot password?
              </a>
            )}
          </div>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "login-error" : undefined}
            required
          />
          <FieldError id="login-error" message={error} />
        </div>
        {realm.rememberMe && !usernameHidden && (
          <div className="flex items-center gap-2">
            <Checkbox id="rememberMe" name="rememberMe" value="on" defaultChecked={Boolean(login.rememberMe)} />
            <Label htmlFor="rememberMe" className="font-normal">
              Keep me logged in
            </Label>
          </div>
        )}
        <input type="hidden" name="credentialId" value={kcContext.auth?.selectedCredential ?? ""} />
        <Button type="submit" size="lg" className="w-full" disabled={submitting}>
          {submitting && <Spinner />}
          Log in
        </Button>
      </form>
    </AuthShell>
  );
}
