// Public API of the support feature (backend module `support`): a renter's or host's own support requests. They live
// in Messages (support v6 slice 4): `useSupportInbox` gives the inbox rows (the page passes them into messaging's
// `MessagingLayout`), `CasePanel` shows one request in the inbox panel, `ContactSupportButton` opens the new-request
// form in a dialog (inbox header, trip pages). Also the unread badges, the appeal form and the full-page form for
// links. Staff work cases in the separate staff app (peer-2-peer-car-sharing-staff).
export { AppealView } from "./components/AppealView";
export { CasePanel } from "./components/CasePanel";
export { ContactSupportButton } from "./components/ContactSupportButton";
export { GetHelpButton } from "./components/GetHelpButton";
export { NewCaseView } from "./components/NewCaseView";
export { RestrictedAccountNotice } from "./components/RestrictedAccountNotice";
export { SafetyNotice } from "./components/SafetyNotice";
export { NewCaseSkeleton } from "./components/SupportSkeletons";
export { SupportUnreadBadge, SupportUnreadSidebarBadge } from "./components/SupportUnreadBadge";
export { useSupportInbox } from "./hooks/useSupportInbox";
export type { SupportSide } from "./models/SupportSide";
export { supportReducer } from "./store/supportSlice";
