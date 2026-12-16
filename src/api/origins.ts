// ALLOWED_ORIGINS is typed by hand into GitHub settings. Browsers send an Origin with no trailing
// slash ("https://example.org"), so "https://example.org/" would never match: strip it here.
export function parseAllowedOrigins(raw: string | undefined): string[] {
  return (raw ?? "")
    .split(",")
    .map((o) => o.trim().replace(/\/+$/, ""))
    .filter(Boolean);
}
