"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getToken } from "next-auth/jwt";
import { issuerOf, signOut } from "@/auth";
import { authRoutes } from "@/config/authRoutes";
import { serverEnv } from "@/config/serverEnv";

/**
 * Logs out of this app and of Keycloak (end-session with id_token_hint, so Keycloak does not ask again), then goes
 * back to where that side starts: the home page for a renter, the host login for a host.
 */
export async function logOut() {
  const token = await getToken({
    req: { headers: await headers() },
    secret: process.env.AUTH_SECRET,
    secureCookie: serverEnv.appUrl.startsWith("https://"),
  });
  await signOut({ redirect: false });
  if (!token?.kind || !token.idToken) {
    redirect("/");
  }
  const afterLogout = token.kind === "host" ? authRoutes.host.login : authRoutes.renter.home;
  const endSession = new URL(`${issuerOf(token.kind)}/protocol/openid-connect/logout`);
  endSession.searchParams.set("id_token_hint", token.idToken);
  endSession.searchParams.set("post_logout_redirect_uri", `${serverEnv.appUrl}${afterLogout}`);
  redirect(endSession.toString());
}
