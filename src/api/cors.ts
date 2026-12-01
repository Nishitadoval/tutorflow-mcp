import cors from "cors";

/**
 * CORS for the dashboard-facing REST API.
 *
 * DASHBOARD_ORIGIN accepts one origin or a comma-separated list (handy for
 * a production domain plus a Vercel preview URL). Values are normalized
 * before comparing — whitespace, surrounding quotes, trailing slashes and
 * letter case are ignored — because "https://app.vercel.app/" vs
 * "https://app.vercel.app" is the classic way a correct-looking setting
 * silently fails (browsers send the origin with no trailing slash).
 *
 * When a request is blocked, the exact origin and the configured allowlist
 * are logged, so a mismatch shows up in the host's logs instead of only
 * as an opaque browser error. With no DASHBOARD_ORIGIN set, any origin is
 * allowed (local dev).
 */
function normalize(origin: string): string {
  return origin
    .trim()
    .replace(/^["']|["']$/g, "")
    .replace(/\/+$/, "")
    .toLowerCase();
}

export function parseAllowedOrigins(raw: string | undefined): string[] {
  return (raw ?? "").split(",").map(normalize).filter(Boolean);
}

export function dashboardCors(raw: string | undefined = process.env.DASHBOARD_ORIGIN) {
  const allowed = parseAllowedOrigins(raw);
  if (allowed.length === 0) return cors({ origin: "*" });

  console.error(`CORS: /api allows origins: ${allowed.join(", ")}`);
  return cors({
    origin(origin, callback) {
      // No Origin header = not a browser cross-site request (curl, health checks).
      if (!origin) return callback(null, true);
      if (allowed.includes(normalize(origin))) return callback(null, origin);
      console.error(`CORS: blocked origin "${origin}" — allowed: ${allowed.join(", ")}`);
      callback(null, false);
    },
  });
}
