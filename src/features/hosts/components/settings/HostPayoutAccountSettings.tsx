"use client";

import { Controller } from "react-hook-form";
import { Info } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { SettingsCardSkeleton } from "@/components/settings/SettingsCardSkeleton";
import { useHostPayoutSettings } from "../../hooks/useHostContactSettings";
import { useHostSettingsAccount } from "../../hooks/useHostSettings";
import { HostLoadError } from "./HostLoadState";

/**
 * Settings → Payouts: the bank account the host is paid to. Saved by Hosts today (the payout step of "List your
 * car"); the payments plan moves it to Payments, where the payment provider verifies it.
 */
export function HostPayoutAccountSettings() {
  const settings = useHostSettingsAccount();
  if (!settings.account) {
    return settings.loadError ? (
      <HostLoadError message={settings.loadError.message} onRetry={settings.reload} />
    ) : (
      <SettingsCardSkeleton rows={2} />
    );
  }
  return <PayoutAccountForm saved={settings.account.payoutAccount !== null} />;
}

function PayoutAccountForm({ saved }: { saved: boolean }) {
  const payout = useHostPayoutSettings();
  const { control } = payout.form;
  return (
    <form noValidate onSubmit={payout.onSubmit}>
      <Card>
        <CardHeader>
          <CardTitle>Payout account</CardTitle>
          <CardDescription>Earnings from your trips are paid to this bank account.</CardDescription>
          <CardAction>{saved ? <Badge variant="secondary">Saved</Badge> : <Badge variant="warning">Missing</Badge>}</CardAction>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <Alert variant="info">
            <Info />
            <AlertTitle>Payouts are not switched on yet</AlertTitle>
            <AlertDescription>We keep your bank details safe; no money is moved until payments go live.</AlertDescription>
          </Alert>
          <FieldGroup>
            <Controller
              name="accountHolder"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="settings-payout-holder">Account holder</FieldLabel>
                  <Input {...field} id="settings-payout-holder" autoComplete="name" className="max-w-md" aria-invalid={fieldState.invalid} />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            <Controller
              name="iban"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="settings-payout-iban">IBAN</FieldLabel>
                  <Input
                    {...field}
                    id="settings-payout-iban"
                    className="max-w-md uppercase"
                    placeholder="MK07 2501 2000 0058 984"
                    aria-invalid={fieldState.invalid}
                  />
                  <FieldDescription>The international bank account number on your bank card or statement.</FieldDescription>
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
          </FieldGroup>
          {payout.error && (
            <Alert variant="error">
              <AlertDescription>{payout.error}</AlertDescription>
            </Alert>
          )}
        </CardContent>
        <CardFooter className="justify-end border-t">
          <Button type="submit" disabled={payout.busy}>
            {payout.busy && <Spinner />}
            Save
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
