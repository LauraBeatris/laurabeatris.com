const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
/** The longest token Turnstile makes. */
export const MAX_CHECK_TOKEN_LENGTH = 2048;

// Cloudflare publishes these for development. Some pass everyone, and they
// answer for example.com whatever page they ran on.
const TEST_SECRET = /^[1-3]x0+[A-Z]{2}$/;

/**
 * Whether a person passed the check in their browser, according to Cloudflare:
 * - `failed`: there was no proof, or it's forged or made for something else
 * - `expired`: the proof is over five minutes old, or was used already
 * - `unavailable`: there's no telling, so nobody gets through
 */
export type CheckResult = "passed" | "failed" | "expired" | "unavailable";

/** Asks Cloudflare about a token. Each one is good for a single question. */
export async function verifyPerson(
  token: unknown,
  { action, hostname }: { action: string; hostname: string },
): Promise<CheckResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    console.error("TURNSTILE_SECRET_KEY isn't set, so nobody can pass the check.");
    return "unavailable";
  }

  const isTest = TEST_SECRET.test(secret);
  if (isTest && process.env.VERCEL_ENV === "production") {
    console.error("TURNSTILE_SECRET_KEY is a test key, which would let everyone through.");
    return "unavailable";
  }

  if (typeof token !== "string" || !token || token.length > MAX_CHECK_TOKEN_LENGTH) {
    return "failed";
  }

  let result: {
    success?: boolean;
    action?: string;
    hostname?: string;
    "error-codes"?: string[];
  } | null;
  try {
    const response = await fetch(VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret, response: token }),
      signal: AbortSignal.timeout(5000),
    });
    result = await response.json();
  } catch (error) {
    console.error("Couldn't reach Turnstile:", error);
    return "unavailable";
  }

  if (result?.success === true) {
    const isOurs = result.action === action && result.hostname === hostname;
    return isTest || isOurs ? "passed" : "failed";
  }

  const errors = result?.["error-codes"] ?? [];
  if (errors.includes("timeout-or-duplicate")) return "expired";
  if (errors.includes("invalid-input-response")) return "failed";
  // What's left is a wrong key or a problem at Cloudflare, not the visitor
  console.error("Turnstile couldn't check a token:", errors);
  return "unavailable";
}
