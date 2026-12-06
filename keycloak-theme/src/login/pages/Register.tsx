import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import type { I18n } from "../i18n";
import type { KcContext } from "../KcContext";
import { AuthShell } from "../components/AuthShell";
import { FieldError } from "../components/FieldError";
import { PasswordInput } from "../components/PasswordInput";
import { sideOf } from "../side";

type RegisterContext = Extract<KcContext, { pageId: "register.ftl" }>;
type Attribute = RegisterContext["profile"]["attributesByName"][string];

const COPY = {
  renter: { title: "Create your account", description: "Sign up to rent. You'll add your driver's license before your first trip." },
  host: {
    title: "Become a host",
    description: "Hosts are independent contractors. After sign-up you add a payout account and accept the host agreement.",
  },
  staff: { title: "Create an account", description: "" },
};

/** Known fields get a fixed label, order and input type; any other attribute of the user profile still renders. */
const FIELDS: Record<string, { label: string; type: string; autoComplete: string; half?: boolean }> = {
  firstName: { label: "First name", type: "text", autoComplete: "given-name", half: true },
  lastName: { label: "Last name", type: "text", autoComplete: "family-name", half: true },
  email: { label: "Email", type: "email", autoComplete: "email" },
  username: { label: "Username", type: "text", autoComplete: "username" },
};
const ORDER = Object.keys(FIELDS);

function byOrder(a: Attribute, b: Attribute) {
  const rank = (attribute: Attribute) => (ORDER.includes(attribute.name) ? ORDER.indexOf(attribute.name) : ORDER.length);
  return rank(a) - rank(b);
}

/**
 * Keycloak's register.ftl. Fields come from the realm's user profile; Keycloak validates them and sends errors back
 * per field. The account in the app is opened on the first login after sign-up.
 */
export default function Register({ kcContext, i18n }: { kcContext: RegisterContext; i18n: I18n }) {
  const { url, realm, profile, messagesPerField, passwordRequired, termsAcceptanceRequired } = kcContext;
  const side = sideOf(realm.name);
  const [submitting, setSubmitting] = useState(false);
  const attributes = Object.values(profile.attributesByName)
    .filter((attribute) => !(realm.registrationEmailAsUsername && attribute.name === "username"))
    .sort(byOrder);

  return (
    <AuthShell
      kcContext={kcContext}
      side={side}
      mode="register"
      title={COPY[side].title}
      description={COPY[side].description}
      loginUrl={url.loginUrl}
      registerUrl={url.registrationAction}
    >
      <form
        action={url.registrationAction}
        method="post"
        className="grid grid-cols-2 gap-x-4 gap-y-5"
        onSubmit={() => setSubmitting(true)}
      >
        {attributes.map((attribute, index) => {
          const field = FIELDS[attribute.name];
          const error = messagesPerField.get(attribute.name);
          const errorId = `${attribute.name}-error`;
          return (
            <div key={attribute.name} className={field?.half ? "col-span-2 flex flex-col gap-2 sm:col-span-1" : "col-span-2 flex flex-col gap-2"}>
              <Label htmlFor={attribute.name}>
                {field?.label ?? i18n.advancedMsgStr(attribute.displayName ?? attribute.name)}
              </Label>
              <Input
                id={attribute.name}
                name={attribute.name}
                type={field?.type ?? "text"}
                autoComplete={field?.autoComplete ?? attribute.autocomplete}
                autoFocus={index === 0}
                defaultValue={attribute.value ?? ""}
                readOnly={attribute.readOnly}
                required={attribute.required}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? errorId : undefined}
              />
              <FieldError id={errorId} message={error} />
            </div>
          );
        })}

        {passwordRequired && (
          <>
            <div className="col-span-2 flex flex-col gap-2">
              <Label htmlFor="password">Password</Label>
              <PasswordInput
                id="password"
                name="password"
                autoComplete="new-password"
                aria-invalid={messagesPerField.existsError("password")}
                aria-describedby="password-error"
                required
              />
              <FieldError id="password-error" message={messagesPerField.get("password")} />
            </div>
            <div className="col-span-2 flex flex-col gap-2">
              <Label htmlFor="password-confirm">Repeat password</Label>
              <PasswordInput
                id="password-confirm"
                name="password-confirm"
                autoComplete="new-password"
                aria-invalid={messagesPerField.existsError("password-confirm")}
                aria-describedby="password-confirm-error"
                required
              />
              <FieldError id="password-confirm-error" message={messagesPerField.get("password-confirm")} />
            </div>
          </>
        )}

        {termsAcceptanceRequired && (
          <div className="col-span-2 flex items-start gap-2">
            <Checkbox id="termsAccepted" name="termsAccepted" value="on" required />
            <Label htmlFor="termsAccepted" className="leading-snug font-normal">
              {side === "host"
                ? "I accept the terms of use. I understand the host agreement is accepted separately in the host portal."
                : "I accept the terms of use and the privacy policy."}
            </Label>
          </div>
        )}

        <Button type="submit" size="lg" className="col-span-2 w-full" disabled={submitting}>
          {submitting && <Spinner />}
          {side === "host" ? "Create host account" : "Create account"}
        </Button>
      </form>
    </AuthShell>
  );
}
