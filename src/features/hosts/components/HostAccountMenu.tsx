import Link from "next/link";
import { ChevronsUpDown, KeyRound, LifeBuoy, Settings } from "lucide-react";
import { PersonAvatar } from "@/components/avatar/PersonAvatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { authRoutes } from "@/config/authRoutes";
import { getCurrentAccount, LogOutMenuItem } from "@/features/auth";
import { cn } from "@/lib/utils";

/** Sidebar footer button of the host portal: opens the account menu. */
export function HostAccountMenuButton({
  name,
  email,
  photoUrl,
  className,
  ...props
}: { name?: string; email?: string; photoUrl?: string | null } & React.ComponentProps<typeof SidebarMenuButton>) {
  return (
    <SidebarMenuButton size="lg" className={cn("data-[state=open]:bg-sidebar-accent", className)} {...props}>
      <PersonAvatar name={name ?? "Host"} photoUrl={photoUrl} />
      <span className="grid flex-1 text-left text-sm leading-tight">
        <span className="truncate font-medium">{name ?? "Host"}</span>
        <span className="truncate text-xs text-sidebar-foreground/70">{email ?? ""}</span>
      </span>
      <ChevronsUpDown className="ml-auto size-4" />
    </SidebarMenuButton>
  );
}

/** Placeholder for the sidebar footer while the session is read: avatar, name and email. */
export function HostAccountMenuSkeleton() {
  return (
    <SidebarMenu>
      <SidebarMenuItem className="flex h-12 items-center gap-2 p-2" aria-busy="true" aria-label="Loading your account">
        <Skeleton className="size-8 shrink-0 rounded-full" />
        <div className="grid flex-1 gap-1.5 group-data-[collapsible=icon]:hidden">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-3 w-32" />
        </div>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

/**
 * Account menu in the host portal's sidebar footer. Reads the session, so it renders inside <Suspense>.
 * The proxy already guarantees a host login on every portal page.
 */
export async function HostAccountMenu() {
  const account = await getCurrentAccount();

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <HostAccountMenuButton name={account?.name} email={account?.email} photoUrl={account?.photoUrl} />
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" className="w-(--radix-dropdown-menu-trigger-width) min-w-56">
            <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">Host account</DropdownMenuLabel>
            <DropdownMenuItem asChild>
              <Link href="/host/settings">
                <Settings />
                Settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/help">
                <LifeBuoy />
                Host support
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href={authRoutes.renter.home}>
                <KeyRound />
                Rent a car instead
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <LogOutMenuItem />
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
