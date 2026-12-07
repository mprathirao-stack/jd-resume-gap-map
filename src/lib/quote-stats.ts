import type { Rating, VerifiedMatch } from "./gap";

/** One analysis's results, named so the report can say which case a number came from. */
export type CaseResult = { name: string; matches: VerifiedMatch[] };

type Counts = { requirements: number; offered: number; verified: number; rejected: number; gaps: number };

export type Rejection = {
	case: string;
	requirementId: string;
	requirement: string;
	rating: Rating;
	quote: string;
};

function count(matches: VerifiedMatch[]): Counts {
	const verified = matches.filter((m) => m.evidence === "verified").length;
	const rejected = matches.filter((m) => m.evidence === "unverified").length;
	return {
		requirements: matches.length,
		offered: verified + rejected,
		verified,
		rejected,
		gaps: matches.filter((m) => m.evidence === "none").length,
	};
}

/**
 * How often the model's quotes pass the check (issue #6). "Offered" is every covered or partly
 * rating the model proposed with a quote; the check keeps it (verified) or throws it out (rejected).
 * Gaps the model itself called are counted apart: there is no quote to check.
 */
export function summarizeQuotes(results: CaseResult[]) {
	const cases = results.map((r) => ({ name: r.name, ...count(r.matches) }));
	const total = count(results.flatMap((r) => r.matches));
	const rejections: Rejection[] = results.flatMap((r) =>
		r.matches.flatMap((m) =>
			m.evidence === "unverified" && m.claimed
				? [{ case: r.name, requirementId: m.id, requirement: m.text, ...m.claimed }]
				: [],
		),
	);
	const passRatePct = total.offered === 0 ? null : Math.round((1000 * total.verified) / total.offered) / 10;
	return { cases, total, passRatePct, rejections };
}

const words = (text: string) => new Set(text.toLowerCase().match(/[a-z0-9]+/g) ?? []);

/**
 * The résumé line sharing the most words with a quote, so a person reviewing a rejected quote can
 * tell a paraphrase (a close line exists) from an invention (nothing close). Bullets are dropped.
 */
export function closestLine(resume: string, quote: string): string | null {
	const wanted = words(quote);
	let best: { line: string; shared: number } | null = null;
	for (const raw of resume.split("\n")) {
		const line = raw.replace(/^[\s•·▪●◦‣*-]+/, "").trim();
		const shared = [...words(line)].filter((w) => wanted.has(w)).length;
		if (shared > 0 && (best === null || shared > best.shared)) best = { line, shared };
	}
	return best?.line ?? null;
}
