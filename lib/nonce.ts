import { headers } from "next/headers";

/** This request's script nonce, or nothing when CSP_NONCE is off (then pages stay static). */
export const cspNonce = (): string | undefined => (process.env.CSP_NONCE !== "0" ? headers().get("x-nonce") ?? undefined : undefined);
