"use client";

import { RotateCw } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

/** Shown in a host Settings tab when the account could not be loaded. */
export function HostLoadError({ message, onRetry }: { message?: string; onRetry: () => void }) {
  return (
    <Alert variant="error">
      <AlertTitle>Your account could not be loaded</AlertTitle>
      <AlertDescription className="flex flex-col items-start gap-3">
        {message}
        <Button variant="outline" size="sm" onClick={onRetry}>
          <RotateCw /> Try again
        </Button>
      </AlertDescription>
    </Alert>
  );
}
