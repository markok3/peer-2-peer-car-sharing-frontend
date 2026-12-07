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
import { useCloseRenterAccount } from "../../hooks/useCloseRenterAccount";

/**
 * Settings → Login and security: close the renter account (the backend keeps it, closed, for its history).
 *
 * @param logOut the auth feature's log-out server action, passed down from the page
 */
export function CloseRenterAccountCard({ logOut }: { logOut: () => Promise<void> }) {
  const close = useCloseRenterAccount(logOut);
  return (
    <Card className="border-destructive/30">
      <CardHeader>
        <CardTitle>Close your account</CardTitle>
        <CardDescription>You won&apos;t be able to book cars any more. Your past trips stay on record.</CardDescription>
        <CardAction>
          <AlertDialog open={close.open} onOpenChange={close.setOpen}>
            <AlertDialogTrigger asChild>
              <Button variant="outline" className="text-destructive">
                Close account
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Close your account?</AlertDialogTitle>
                <AlertDialogDescription>
                  You won&apos;t be able to book cars with this account any more, and you will be logged out. This
                  can&apos;t be undone here; contact support if you change your mind.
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
