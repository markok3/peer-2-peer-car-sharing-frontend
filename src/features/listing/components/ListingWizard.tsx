"use client";

import { Check, ChevronDown, CircleAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { HostOnboardingProvider } from "../hooks/useHostOnboarding";
import { useListingWizard } from "../hooks/useListingWizard";
import type { HostOnboarding, HostStepComponents } from "../models/HostOnboarding";
import type { WizardStepId } from "../models/WizardStep";
import type { ListingStepProps } from "../models/ListingStepProps";
import { AvailabilityStep } from "./AvailabilityStep";
import { CarPhotosStep } from "./CarPhotosStep";
import { CarStep } from "./CarStep";
import { GoalsStep } from "./GoalsStep";
import { ListingWizardSkeleton } from "./ListingWizardSkeleton";
import { MonthlyTripsStep } from "./MonthlyTripsStep";
import { SafetyStandardsStep } from "./SafetyStandardsStep";
import { SubmitStep } from "./SubmitStep";
import { VehicleDetailsStep } from "./VehicleDetailsStep";

const listingSteps: Record<Exclude<WizardStepId, keyof HostStepComponents>, (props: ListingStepProps) => React.ReactNode> = {
  car: CarStep,
  goals: GoalsStep,
  "monthly-trips": MonthlyTripsStep,
  availability: AvailabilityStep,
  "vehicle-details": VehicleDetailsStep,
  photos: CarPhotosStep,
  safety: SafetyStandardsStep,
  submit: SubmitStep,
};

type ListingWizardProps = {
  listingId: string;
  /** The host's account and its own steps (profile photo, mobile number, payout), from the hosts feature via the page. */
  host: HostOnboarding;
  hostSteps: HostStepComponents;
};

/**
 * "List your car", Turo style: the steps on the left (done ones ticked, any step can be reopened), the open step on
 * the right. On phones the step list folds away under the progress bar, so each step starts at the top of the screen. Leaving and coming back resumes at the first step that is not done. The host's steps and account come
 * from the page, so listing never imports the hosts feature.
 */
export function ListingWizard({ listingId, host, hostSteps }: ListingWizardProps) {
  return (
    <HostOnboardingProvider value={host}>
      <ListingWizardSteps listingId={listingId} hostSteps={hostSteps} />
    </HostOnboardingProvider>
  );
}

function ListingWizardSteps({ listingId, hostSteps }: Omit<ListingWizardProps, "host">) {
  const wizard = useListingWizard(listingId);

  if (wizard.loadError) {
    return (
      <Alert variant="error">
        <CircleAlert />
        <AlertTitle>This listing could not be opened</AlertTitle>
        <AlertDescription>{wizard.loadError.message}</AlertDescription>
      </Alert>
    );
  }

  if (!wizard.ready) {
    return <ListingWizardSkeleton />;
  }

  const stepComponents = { ...listingSteps, ...hostSteps };
  const Step = stepComponents[wizard.current.id];
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[18rem_1fr]">
      <Collapsible asChild>
        <Card className="group/steps gap-4 lg:sticky lg:top-6 lg:gap-6">
          <CardHeader className="space-y-3">
            <CardTitle>List your car</CardTitle>
            <Progress value={wizard.progress} aria-label="Listing progress" />
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm text-muted-foreground">{wizard.progress}% done</p>
              <CollapsibleTrigger asChild>
                <Button variant="ghost" size="sm" className="-my-1 -mr-2 lg:hidden">
                  All steps
                  <ChevronDown className="transition-transform group-data-[state=open]/steps:rotate-180" />
                </Button>
              </CollapsibleTrigger>
            </div>
          </CardHeader>
          <CollapsibleContent forceMount className="data-[state=closed]:hidden lg:data-[state=closed]:block">
            <CardContent>
              <nav aria-label="Listing steps">
                <ol className="space-y-1">
                  {wizard.steps.map((step) => {
                    const active = step.id === wizard.current.id;
                    return (
                      <li key={step.id}>
                        <Button
                          variant="ghost"
                          aria-current={active ? "step" : undefined}
                          className={cn("w-full justify-start gap-3", active && "bg-accent text-accent-foreground")}
                          onClick={() => wizard.goTo(step.id)}
                        >
                          <span
                            className={cn(
                              "flex size-6 shrink-0 items-center justify-center rounded-full border text-xs",
                              step.done && "border-primary bg-primary text-primary-foreground",
                            )}
                          >
                            {step.done ? <Check className="size-3.5" /> : step.number}
                          </span>
                          <span className="truncate">{step.title}</span>
                          {step.optional && !step.done && (
                            <span className="ml-auto text-xs text-muted-foreground">Optional</span>
                          )}
                        </Button>
                      </li>
                    );
                  })}
                </ol>
              </nav>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>
      <section className="max-w-3xl min-w-0">
        <Step
          key={wizard.current.id}
          eyebrow={wizard.eyebrow}
          onBack={wizard.goBack}
          onContinue={wizard.goNext}
          onGoTo={wizard.goTo}
        />
      </section>
    </div>
  );
}
