"use client";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { useCloseHostAccount } from "../../hooks/useHostSettings";

/**
 * Settings → Login and security: close the host account. Its cars are delisted; the backend keeps the account,
 * closed, for its history.
 *
 * @param logOut the auth feature's log-out server action, passed down from the page
 */
export function CloseHostAccountCard({ logOut }: { logOut: () => Promise<void> }) {
  const close = useCloseHostAccount(logOut);
  return (
    <Card className="border-destructive/30">
      <CardHeader>
        <CardTitle>Close your host account</CardTitle>
        <CardDescription>All your cars are taken off the site. Your past trips stay on record.</CardDescription>
        <CardAction>
          <AlertDialog open={close.open} onOpenChange={close.setOpen}>
            <AlertDialogTrigger asChild>
              <Button variant="outline" className="text-destructive">
                Close account
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Close your host account?</AlertDialogTitle>
                <AlertDialogDescription>
                  Your cars are delisted and guests can no longer book them, and you will be logged out. Cancel or
                  finish your upcoming trips first. This can&apos;t be undone here; contact host support if you change
                  your mind.
                </AlertDialogDescription>
              </AlertDialogHeader>
              {close.error && (
                <Alert variant="error">
                  <AlertDescription>{close.error}</AlertDescription>
                </Alert>
              )}
              <AlertDialogFooter>
                <AlertDialogCancel disabled={close.closing}>Keep my account</AlertDialogCancel>
                <Button variant="destructive" disabled={close.closing} onClick={close.confirm}>
                  {close.closing && <Spinner />}
                  Close account
                </Button>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardAction>
      </CardHeader>
    </Card>
  );
}
