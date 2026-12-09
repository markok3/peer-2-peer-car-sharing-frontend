/**
 * What the platform keeps from a trip and when the host's share is released. Mirrors the backend: Balances'
 * `FeePolicy.V1` (2000 basis points) and `balances.release-after` (P3D). Update both together.
 */
export const PLATFORM_FEE_PERCENT = 20;
export const HOST_SHARE_PERCENT = 100 - PLATFORM_FEE_PERCENT;
export const EARNINGS_RELEASE_DAYS = 3;
