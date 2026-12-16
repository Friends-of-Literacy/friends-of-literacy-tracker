// Neon Auth refuses requests from a website address that isn't on its trusted-domains list
// (403 INVALID_ORIGIN). Without this, staff were told to check their internet connection.
export const ORIGIN_REFUSED =
  "This website's address isn't allowed to sign in yet. Tell the admin: add it to Neon Auth's trusted domains.";
export const UNREACHABLE = "Can't reach the sign-in service. Check the internet connection.";

type MaybeAuthError = { code?: unknown; message?: unknown; status?: unknown; error?: unknown } | null | undefined;

export function isOriginRefused(e: unknown): boolean {
  const err = e as MaybeAuthError;
  if (!err || typeof err !== "object") return false;
  if (err.code === "INVALID_ORIGIN") return true;
  if (typeof err.message === "string" && /invalid origin/i.test(err.message)) return true;
  // Some client errors wrap the server's answer in `error`.
  return err.error !== undefined && err.error !== e && isOriginRefused(err.error);
}

/** Text for a sign-in call that threw instead of answering. */
export function unreachableText(e: unknown): string {
  return isOriginRefused(e) ? ORIGIN_REFUSED : UNREACHABLE;
}
