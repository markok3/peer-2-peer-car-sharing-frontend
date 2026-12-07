"use client";

import { CreditCard, EllipsisVertical, Plus, RotateCw } from "lucide-react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "@/components/ui/item";
import { Spinner } from "@/components/ui/spinner";
import { SettingsCardSkeleton } from "@/components/settings/SettingsCardSkeleton";
import { usePaymentMethods } from "../hooks/usePaymentMethods";
import { AddCardDialog } from "./AddCardDialog";
import { PaymentsUnavailable } from "./PaymentsUnavailable";

/** Settings → Payments for renters: saved cards, the default one, add and remove. */
export function PaymentMethodsCard() {
  const cards = usePaymentMethods();

  if (cards.state === "idle" || cards.state === "loading") {
    return <SettingsCardSkeleton rows={2} />;
  }
  if (cards.state === "unavailable") {
    return (
      <PaymentsUnavailable
        title="Payments aren't switched on yet"
        description="Soon you can save a card here and pay for trips in the app. Nothing is charged until then."
      />
    );
  }
  if (cards.state === "error") {
    return (
      <Alert variant="error">
        <AlertTitle>Your cards could not be loaded</AlertTitle>
        <AlertDescription className="flex flex-col items-start gap-3">
          {cards.error}
          <Button variant="outline" size="sm" onClick={cards.reload}>
            <RotateCw /> Try again
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Payment methods</CardTitle>
        <CardDescription>Your default card pays for new trips. You can pick another card at checkout.</CardDescription>
        {cards.methods.length > 0 && (
          <CardAction>
            <Button variant="outline" onClick={() => cards.setAdding(true)}>
              <Plus /> Add card
            </Button>
          </CardAction>
        )}
      </CardHeader>
      <CardContent>
        {cards.methods.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <CreditCard />
              </EmptyMedia>
              <EmptyTitle>No cards yet</EmptyTitle>
              <EmptyDescription>Save a card now and checkout takes one tap.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button onClick={() => cards.setAdding(true)}>
                <Plus /> Add card
              </Button>
            </EmptyContent>
          </Empty>
        ) : (
          <ItemGroup>
            {cards.methods.map((method, index) => (
              <div key={method.id} className="contents">
                {index > 0 && <ItemSeparator />}
                <Item className="px-0">
                  <ItemMedia variant="icon">
                    <CreditCard />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>
                      {method.label}
                      {method.isDefault && <Badge variant="secondary">Default</Badge>}
                      {method.expired && <Badge variant="destructive">Expired</Badge>}
                    </ItemTitle>
                    <ItemDescription>
                      Expires {method.expiry}
                      {method.holderName && ` · ${method.holderName}`}
                    </ItemDescription>
                  </ItemContent>
                  <ItemActions>
                    {cards.pendingId === method.id ? (
                      <Spinner />
                    ) : (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" aria-label={`Options for ${method.label}`}>
                            <EllipsisVertical />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            disabled={method.isDefault || method.expired}
                            onSelect={() => cards.makeDefault(method)}
                          >
                            Make default
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            variant="destructive"
                            disabled={!method.canRemove}
                            onSelect={() => cards.askToRemove(method)}
                          >
                            Remove
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </ItemActions>
                </Item>
                {!method.canRemove && method.removalBlockedReason && (
                  <p className="pb-2 text-sm text-muted-foreground">{method.removalBlockedReason}</p>
                )}
              </div>
            ))}
          </ItemGroup>
        )}
        {cards.error && !cards.removing && (
          <Alert variant="error" className="mt-4">
            <AlertDescription>{cards.error}</AlertDescription>
          </Alert>
        )}
      </CardContent>

      <AddCardDialog open={cards.adding} onOpenChange={cards.setAdding} />

      <AlertDialog open={cards.removing !== null} onOpenChange={(open) => !open && cards.askToRemove(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove {cards.removing?.label}?</AlertDialogTitle>
            <AlertDialogDescription>
              {cards.removing?.isDefault
                ? "This is your default card. Your next trip asks you to choose another one."
                : "You can add it again at any time."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {cards.error && (
            <Alert variant="error">
              <AlertDescription>{cards.error}</AlertDescription>
            </Alert>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={cards.pendingId !== null}>Keep card</AlertDialogCancel>
            <Button variant="destructive" disabled={cards.pendingId !== null} onClick={cards.confirmRemove}>
              {cards.pendingId !== null && <Spinner />}
              Remove
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
