// Guardrails for a free public demo: a per-visitor rate limit, and plain explanations when the
// AI can't answer. Plain functions, so they're tested without Cloudflare.
import { AnalysisError } from "./analyze";

/** How many live analyses one visitor may run per minute (each is two AI calls). */
export const RATE_LIMIT = { perMinute: 5, period: 60 } as const;

/** The part of Cloudflare's rate-limit binding this code uses. */
export type Limiter = { limit: (options: { key: string }) => Promise<{ success: boolean }> };

/**
 * The rate limiter's key for a visitor: a SHA-256 hash of their IP address, so the address itself
 * is never handed on. Visitors with no known address share one bucket.
 */
export async function visitorKey(ip: string | undefined): Promise<string> {
	const digest = await crypto.subtle.digest(
		"SHA-256",
		new TextEncoder().encode(`gap-map:${ip || "unknown"}`),
	);
	return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Count one analysis for this visitor; throws a plain explanation once they're over the limit. */
export async function checkRateLimit(limiter: Limiter, key: string): Promise<void> {
	const { success } = await limiter.limit({ key });
	if (!success) {
		throw new AnalysisError(
			`That's ${RATE_LIMIT.perMinute} analyses in a minute, the most this free demo allows. Wait a minute and try again.`,
		);
	}
}

/**
 * What to tell the visitor when the AI call itself failed. The details go to the log, never to
 * the page. Workers AI reports a used-up daily free allowance as error 4006.
 */
export function friendlyAiError(error: unknown): string {
	const message = error instanceof Error ? error.message : "";
	if (/\b4006\b|daily free allocation/i.test(message)) {
		return "The free AI allowance for today is used up. Try again tomorrow, or click “Try the sample” to see a saved result.";
	}
	return "The AI service isn't available right now. Please try again in a minute.";
}
