import type { ReactNode } from "react";
import Link from "next/link";
import { Menu, UserRound } from "lucide-react";
import { PersonAvatar } from "@/components/avatar/PersonAvatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { authRoutes } from "@/config/authRoutes";
import { getCurrentAccount, LogOutMenuItem } from "@/features/auth";
import { MessagingLive, UnreadMessagesBadge, UnreadMessagesDot } from "@/features/messaging";

/**
 * The round menu button of the renter site's header. Also the placeholder while the session is read. A logged-in
 * person gets their profile photo (hosts) or initials; a visitor gets the person icon. `indicator` (unread messages)
 * sits on top of it.
 */
export function RenterAccountMenuButton({
  account,
  indicator,
  ...props
}: {
  account?: { name: string; photoUrl: string | null } | null;
  indicator?: React.ReactNode;
} & React.ComponentProps<typeof Button>) {
  return (
    <Button variant="outline" className="relative rounded-full pr-2 pl-3" aria-label="Open menu" {...props}>
      <Menu />
      {account ? (
        <PersonAvatar name={account.name} photoUrl={account.photoUrl} className="size-7" fallbackClassName="text-xs" />
      ) : (
        <span className="flex size-7 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
          <UserRound className="size-4" />
        </span>
      )}
      {indicator}
    </Button>
  );
}

/**
 * Account menu of the renter site. Reads the session, so it must be rendered inside <Suspense> (see SiteHeader).
 * A guest gets log in and sign up; a renter gets trips and the account; someone logged in to the host portal is
 * sent back there, because a host login is not a renter account. Login links are plain <a>, not <Link>, so they are
 * never prefetched: they start the Keycloak login. For a renter it also mounts `MessagingLive` (the chat connection on
 * every page of the site) and shows unread messages on the button and the Inbox item. `supportBadge` is a slot on the
 * Support item, filled by the header with the support feature's unread badge; it is shown to renters only.
 */
export async function RenterAccountMenu({ supportBadge }: { supportBadge?: ReactNode }) {
  const account = await getCurrentAccount();

  const renter = account?.kind === "renter";

  return (
    <DropdownMenu>
      {renter && <MessagingLive side="renter" />}
      <DropdownMenuTrigger asChild>
        <RenterAccountMenuButton account={account} indicator={renter ? <UnreadMessagesDot /> : undefined} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        {account?.kind === "renter" && (
          <>
            <DropdownMenuLabel className="flex flex-col gap-1">
              <span className="truncate">{account.name}</span>
              <span className="truncate text-xs font-normal text-muted-foreground">{account.email}</span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/trips">Trips</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/favourites">Favourites</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/resolution-centre">Resolution centre</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/inbox">
                Inbox
                <UnreadMessagesBadge className="ml-auto" />
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/account/verification">Driver&apos;s license</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/account/profile">Account settings</Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/inbox?filter=support">
                Support
                {supportBadge}
              </Link>
            </DropdownMenuItem>
            <LogOutMenuItem />
          </>
        )}
        {account?.kind === "host" && (
          <>
            <DropdownMenuLabel className="flex flex-col gap-1">
              <span className="truncate">{account.name}</span>
              <Badge variant="secondary">Host account</Badge>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href={authRoutes.host.home}>Go to the host portal</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <a href={authRoutes.renter.login}>Log in as a renter</a>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <LogOutMenuItem />
          </>
        )}
        {!account && (
          <>
            <DropdownMenuItem asChild>
              <a href={authRoutes.renter.login}>Log in</a>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <a href={authRoutes.renter.signup}>Sign up</a>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/list-your-car">Become a host</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <a href={authRoutes.host.login}>Host login</a>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/how-it-works">How it works</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/inbox?filter=support">
                Support
                {supportBadge}
              </Link>
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
