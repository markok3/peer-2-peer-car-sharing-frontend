"use client";

import { Heart, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { AccountKind } from "@/features/auth";

type FavouriteLoginDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** "host" when someone logged in to the host portal tapped the heart; null for a visitor. */
  viewer: AccountKind | null;
  loginHref: string;
  signupHref: string;
  onLeaveToLogin: () => void;
};

/**
 * Asks a visitor to log in (or sign up) before saving a car; tells a host that favourites belong to a renter account.
 * The links are plain <a>, not <Link>: the login routes start the Keycloak login and must not be prefetched.
 */
export function FavouriteLoginDialog({
  open,
  onOpenChange,
  viewer,
  loginHref,
  signupHref,
  onLeaveToLogin,
}: FavouriteLoginDialogProps) {
  const host = viewer === "host";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="items-center text-center sm:items-center sm:text-center">
          <span className="mb-2 flex size-12 items-center justify-center rounded-full bg-primary-soft text-primary">
            <Heart className="size-6 fill-primary" />
          </span>
          <DialogTitle>{host ? "Favourites are for renters" : "Log in to save cars"}</DialogTitle>
          <DialogDescription>
            {host
              ? "You're logged in to the host portal. Log in with a renter account to save the cars you like."
              : "Save the cars you like and find them again in Favourites. We'll save this one as soon as you're in."}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex-col gap-2 sm:flex-col">
          <Button asChild className="w-full">
            <a href={loginHref} onClick={onLeaveToLogin}>
              <LogIn /> {host ? "Log in as a renter" : "Log in"}
            </a>
          </Button>
          {host ? (
            <DialogClose asChild>
              <Button variant="ghost" className="w-full">
                Not now
              </Button>
            </DialogClose>
          ) : (
            <Button asChild variant="outline" className="w-full">
              <a href={signupHref} onClick={onLeaveToLogin}>
                Sign up
              </a>
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
