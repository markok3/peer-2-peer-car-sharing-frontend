// Server-only public API of the hosts feature: components that read the session on the server. Kept apart from
// index.ts so client code (the listing wizard, the store) can import the hosts feature without pulling them in.
import "server-only";

export { HostSidebar } from "./components/HostSidebar";
export { getMyHostRestriction } from "./api/myRestriction";
