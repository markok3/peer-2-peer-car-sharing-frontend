/**
 * Whether the mobile number step asks for a code sent by SMS. Off for now (any well-formed number is saved), like the
 * backend's `app.hosts.phone-verification-required`; turn both on together with
 * NEXT_PUBLIC_PHONE_VERIFICATION_REQUIRED=true and PHONE_VERIFICATION_REQUIRED=true.
 */
export const phoneVerificationRequired = process.env.NEXT_PUBLIC_PHONE_VERIFICATION_REQUIRED === "true";
