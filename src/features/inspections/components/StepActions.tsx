import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

type StepActionsProps = {
  onBack?: () => void;
  continueLabel?: string;
  busy?: boolean;
  disabled?: boolean;
  /** Submit the step's form (default) or run `onContinue`. */
  onContinue?: () => void;
};

/**
 * Back and the main button of an inspection step: a bar fixed to the bottom of the screen on phones (thumb reach),
 * inline under the step on larger screens.
 */
export function StepActions({ onBack, continueLabel = "Continue", busy, disabled, onContinue }: StepActionsProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 p-4 backdrop-blur sm:static sm:border-t sm:bg-transparent sm:px-0 sm:pt-6 sm:pb-0 sm:backdrop-blur-none">
      <div className="mx-auto flex max-w-3xl items-center gap-3">
        {onBack && (
          <Button type="button" variant="ghost" className="h-12 sm:h-10" onClick={onBack} disabled={busy}>
            <ArrowLeft />
            Back
          </Button>
        )}
        <Button
          type={onContinue ? "button" : "submit"}
          size="lg"
          className="h-12 flex-1 sm:ml-auto sm:h-10 sm:flex-none"
          disabled={busy || disabled}
          onClick={onContinue}
        >
          {busy && <Spinner />}
          {continueLabel}
        </Button>
      </div>
    </div>
  );
}
