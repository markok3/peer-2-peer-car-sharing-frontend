import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

type WizardActionsProps = {
  onBack?: () => void;
  /** Label of the primary (submit) button. */
  continueLabel?: string;
  busy?: boolean;
  disabled?: boolean;
  /** Shown next to the disabled primary button: what is still needed to continue. */
  disabledReason?: string;
  /** For optional steps: continue without saving. */
  onSkip?: () => void;
};

/** Bottom bar of a step of a multi-step flow: Back on the left, Skip (optional steps) and the submit button on the right. */
export function WizardActions({
  onBack,
  continueLabel = "Save and continue",
  busy,
  disabled,
  disabledReason,
  onSkip,
}: WizardActionsProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-6">
      {onBack ? (
        <Button type="button" variant="ghost" onClick={onBack} disabled={busy}>
          <ArrowLeft />
          Back
        </Button>
      ) : (
        <span />
      )}
      <div className="flex flex-wrap items-center justify-end gap-3">
        {disabled && !busy && disabledReason && <p className="text-sm text-muted-foreground">{disabledReason}</p>}
        {onSkip && (
          <Button type="button" variant="ghost" onClick={onSkip} disabled={busy}>
            Skip for now
          </Button>
        )}
        <Button type="submit" size="lg" disabled={busy || disabled}>
          {busy && <Spinner />}
          {continueLabel}
        </Button>
      </div>
    </div>
  );
}
