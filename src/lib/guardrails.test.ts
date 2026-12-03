import { describe, expect, it } from "bun:test";
import { AnalysisError } from "./analyze";
import { checkRateLimit, friendlyAiError, RATE_LIMIT, visitorKey } from "./guardrails";

describe("visitorKey", () => {
	it("is a hash of the visitor's address, never the address itself", async () => {
		const key = await visitorKey("203.0.113.7");
		expect(key).toMatch(/^[0-9a-f]{64}$/);
		expect(key).not.toContain("203.0.113.7");
	});

	it("gives the same visitor the same key, and different visitors different keys", async () => {
		expect(await visitorKey("203.0.113.7")).toBe(await visitorKey("203.0.113.7"));
		expect(await visitorKey("203.0.113.7")).not.toBe(await visitorKey("198.51.100.4"));
	});

	it("puts visitors with no known address in one shared bucket", async () => {
		expect(await visitorKey(undefined)).toBe(await visitorKey(""));
	});
});

describe("checkRateLimit", () => {
	/** A stand-in for Cloudflare's rate limiter: allows `allow` calls per key, then refuses. */
	const fakeLimiter = (allow: number) => {
		const seen = new Map<string, number>();
		return {
			limit: async ({ key }: { key: string }) => {
				const n = (seen.get(key) ?? 0) + 1;
				seen.set(key, n);
				return { success: n <= allow };
			},
		};
	};

	it("lets a visitor through up to the limit, then explains the wait", async () => {
		const limiter = fakeLimiter(RATE_LIMIT.perMinute);
		for (let i = 0; i < RATE_LIMIT.perMinute; i++) await checkRateLimit(limiter, "a");
		await expect(checkRateLimit(limiter, "a")).rejects.toThrow(AnalysisError);
		await expect(checkRateLimit(limiter, "a")).rejects.toThrow(
			`That's ${RATE_LIMIT.perMinute} analyses in a minute, the most this free demo allows. Wait a minute and try again.`,
		);
	});

	it("counts each visitor separately", async () => {
		const limiter = fakeLimiter(1);
		await checkRateLimit(limiter, "a");
		await checkRateLimit(limiter, "b");
		await expect(checkRateLimit(limiter, "a")).rejects.toThrow(AnalysisError);
	});
});

describe("friendlyAiError", () => {
	it("explains when the day's free AI allowance is used up", () => {
		const error = new Error("4006: you have used up your daily free allocation of 10,000 neurons");
		expect(friendlyAiError(error)).toBe(
			"The free AI allowance for today is used up. Try again tomorrow, or click “Try the sample” to see a saved result.",
		);
	});

	it("says the AI is unavailable for anything else, without passing on the details", () => {
		expect(friendlyAiError(new Error("socket hang up at 10.0.0.3"))).toBe(
			"The AI service isn't available right now. Please try again in a minute.",
		);
		expect(friendlyAiError("not even an error")).toBe(
			"The AI service isn't available right now. Please try again in a minute.",
		);
	});
});
