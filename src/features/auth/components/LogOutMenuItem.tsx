import { LogOut } from "lucide-react";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { logOut } from "../actions/authActions";

/** "Log out" entry for an account dropdown. Ends the app session and the Keycloak session. */
export function LogOutMenuItem() {
  return (
    <form action={logOut}>
      <DropdownMenuItem asChild>
        <button type="submit" className="w-full">
          <LogOut />
          Log out
        </button>
      </DropdownMenuItem>
    </form>
  );
}
