import { Siren } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { env } from "@/config/env";

/**
 * Emergencies don't wait for a reply in a chat: shown on the support pages and above trip and safety requests.
 * The roadside number appears when `NEXT_PUBLIC_ROADSIDE_PHONE` is set.
 */
export function SafetyNotice() {
  return (
    <Alert variant="warning">
      <Siren />
      <AlertTitle>In an emergency, call 112 first</AlertTitle>
      <AlertDescription>
        {env.roadsidePhone ? (
          <span>
            If someone is hurt or in danger, call 112. For a breakdown on the road, call roadside help on{" "}
            <a href={`tel:${env.roadsidePhone.replace(/\s/g, "")}`} className="font-medium underline">
              {env.roadsidePhone}
            </a>
            . Then tell us here.
          </span>
        ) : (
          <span>If someone is hurt or in danger, call 112. Then tell us here and we&apos;ll help with the rest.</span>
        )}
      </AlertDescription>
    </Alert>
  );
}
