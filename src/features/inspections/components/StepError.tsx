import { CircleAlert } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

/** The step's error (a photo that failed, what is missing, the API's answer). */
export function StepError({ message }: { message: string | null | undefined }) {
  if (!message) return null;
  return (
    <Alert variant="error">
      <CircleAlert />
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  );
}
