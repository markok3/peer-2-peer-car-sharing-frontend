"use client";

import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useDamageHistory } from "../hooks/useDamageHistory";
import { KnownDamageItem } from "./KnownDamageItem";
import { RepairDamageDialog } from "./RepairDamageDialog";

/**
 * The host's damage register of one car: known damage renters reported (each can be marked as repaired) and the
 * repaired history, which is never deleted.
 */
export function CarDamageRegister({ listingId }: { listingId: string }) {
  const register = useDamageHistory(listingId);

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <Button asChild variant="ghost" size="sm" className="w-fit">
        <Link href="/host/vehicles">
          <ArrowLeft /> Your cars
        </Link>
      </Button>
      <header className="flex flex-col gap-2">
        <h1 className="text-h2">Damage reports</h1>
        <p className="text-muted-foreground">
          Damage renters reported at pick-up or return. Renters see known damage on the car page and confirm it at
          check-in. Mark damage as repaired once it is fixed.
        </p>
      </header>
      {register.failed && (
        <Alert variant="error">
          <AlertDescription className="flex flex-col items-start gap-2">
            <span>{register.errorMessage ?? "The damage reports could not be loaded."}</span>
            <Button variant="outline" size="sm" onClick={register.retry}>
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      )}
      {register.loading ? (
        <Skeleton className="h-40 w-full" />
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Known damage</CardTitle>
              <CardDescription>Not repaired yet. Renters see these.</CardDescription>
            </CardHeader>
            <CardContent>
              {register.known.length === 0 ? (
                <Empty>
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <ShieldCheck />
                    </EmptyMedia>
                    <EmptyTitle>No known damage</EmptyTitle>
                    <EmptyDescription>Nothing reported, or everything is repaired.</EmptyDescription>
                  </EmptyHeader>
                </Empty>
              ) : (
                <ul className="flex flex-col gap-5">
                  {register.known.map((damage, index) => (
                    <li key={damage.id} className="flex flex-col gap-5">
                      {index > 0 && <Separator />}
                      <KnownDamageItem
                        damage={damage}
                        action={
                          <RepairDamageDialog
                            disabled={register.saving}
                            onRepair={(note) =>
                              register.repair(damage.id, note).then(() => toast.success("Marked as repaired."))
                            }
                          />
                        }
                      />
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
          {register.repaired.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Repaired</CardTitle>
                <CardDescription>Kept for your records. Renters no longer see these.</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="flex flex-col gap-5">
                  {register.repaired.map((damage, index) => (
                    <li key={damage.id} className="flex flex-col gap-5">
                      {index > 0 && <Separator />}
                      <KnownDamageItem damage={damage} />
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
