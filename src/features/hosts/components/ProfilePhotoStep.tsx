"use client";

import { useRef } from "react";
import { Camera } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { WizardActions } from "@/components/wizard/WizardActions";
import { WizardStepHeader } from "@/components/wizard/WizardStepHeader";
import { useProfilePhotoStep } from "../hooks/useProfilePhotoStep";
import type { HostStepProps } from "../models/HostStepProps";

/** Host step "Profile photo": guests see it on every car of the host. */
export function ProfilePhotoStep({ eyebrow, onBack, onContinue }: HostStepProps) {
  const step = useProfilePhotoStep();
  const fileInput = useRef<HTMLInputElement>(null);
  return (
    <form
      className="space-y-8"
      onSubmit={(event) => {
        event.preventDefault();
        step.submit(onContinue);
      }}
    >
      <WizardStepHeader
        eyebrow={eyebrow}
        title="Add a profile photo"
        description="Guests like to know who they are renting from. Use a clear, friendly photo of your face; it appears on all your cars."
      />
      <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed p-8 sm:flex-row">
        <Avatar className="size-28">
          {step.photoUrl && <AvatarImage src={step.photoUrl} alt="Your profile photo" />}
          <AvatarFallback className="text-h3">{step.initials || <Camera />}</AvatarFallback>
        </Avatar>
        <div className="space-y-2 text-center sm:text-left">
          <Input
            ref={fileInput}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            aria-label="Choose a profile photo"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              step.choose(file);
            }}
          />
          <Button type="button" variant="outline" disabled={step.busy} onClick={() => fileInput.current?.click()}>
            {step.busy ? <Spinner /> : <Camera />}
            {step.hasPhoto ? "Change photo" : "Upload photo"}
          </Button>
          <p className="text-sm text-muted-foreground">JPEG, PNG or WebP. We remove location data from photos.</p>
        </div>
      </div>
      {step.error && (
        <Alert variant="error">
          <AlertDescription>{step.error}</AlertDescription>
        </Alert>
      )}
      <WizardActions onBack={onBack} busy={step.busy} continueLabel="Continue" />
    </form>
  );
}
