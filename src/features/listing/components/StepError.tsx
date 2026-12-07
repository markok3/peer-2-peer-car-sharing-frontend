import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

/** The API's message after a step could not be saved. */
export function StepError({ message }: { message?: string | null }) {
  if (!message) return null;
  return (
    <Alert variant="error">
      <AlertCircle />
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  );
}
