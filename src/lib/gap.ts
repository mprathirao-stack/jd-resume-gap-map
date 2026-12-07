import { z } from "zod";

/** How much a job description cares about a requirement. */
export const Importance = z.enum(["must", "nice"]);
/** How well the résumé meets a requirement. */
export const Rating = z.enum(["covered", "partly", "gap"]);
export type Rating = z.infer<typeof Rating>;

/** One requirement pulled out of a job description. */
export const Requirement = z.object({
	id: z.string().min(1).max(20),
	text: z.string().trim().min(1).max(300),
	importance: Importance,
});
export type Requirement = z.infer<typeof Requirement>;

/** The AI's proposed rating for one requirement, before the code checks it. */
export const AiMatch = z.object({
	requirementId: z.string().min(1).max(20),
	rating: Rating,
	/** Words copied from the résumé that back the rating ("" for a gap). */
	quote: z.string().max(400),
});
export type AiMatch = z.infer<typeof AiMatch>;

/**
 * Where a rating's evidence stands after checking:
 * - verified: the quote really is in the résumé
 * - unverified: the AI claimed a match but its quote isn't in the résumé, so it counts as a gap
 * - none: a gap, nothing to check
 */
export type Evidence = "verified" | "unverified" | "none";

export type VerifiedMatch = Requirement & {
	rating: Rating;
	quote: string | null;
	evidence: Evidence;
	/** For an unverified match only: what the AI claimed before the check threw it out. */
	claimed?: { rating: Rating; quote: string };
};

/** Shortest quote (after tidying) that counts as evidence: a lone "SQL" proves little. */
const MIN_QUOTE_LENGTH = 8;
/** Shortest quote that counts when it is a whole line, such as "PMP" under Certifications (D17). */
const MIN_WHOLE_LINE_LENGTH = 2;

/**
 * The quote as the model meant it: models often wrap a quote in quote marks or end it with a full
 * stop the résumé line doesn't have. Only the ends are touched, never the words in between.
 */
export function tidyQuote(quote: string): string {
	return quote
		.trim()
		.replace(/^["'“”‘’«»]+|["'“”‘’«».,;:]+$/g, "")
		.trim();
}

/** Make text comparable: same case, dashes, quote marks and spacing; bullets removed. */
function normalize(text: string): string {
	return text
		.normalize("NFKC")
		.toLowerCase()
		.replace(/[\u00AD\u200B-\u200D\u2060\uFEFF]/g, "") // soft hyphens and zero-width characters
		.replace(/[‐-―−]/g, "-")
		.replace(/[‘’‚′]/g, "'")
		.replace(/[“”„″]/g, '"')
		.replace(/[•·▪●◦‣*]/g, " ")
		.replace(/\s+/g, " ")
		.trim();
}

/**
 * True when `quote` appears in `resume`, ignoring case, spacing, bullets and punctuation styles.
 * A quote under 8 characters only counts when it is a whole line of the résumé (a certification
 * on its own line), never as part of one: "SQL" inside a skills list still proves little.
 */
export function verifyQuote(resume: string, quote: string): boolean {
	const needle = normalize(tidyQuote(quote));
	if (needle.length >= MIN_QUOTE_LENGTH) return normalize(resume).includes(needle);
	if (needle.length < MIN_WHOLE_LINE_LENGTH) return false;
	return resume.split("\n").some((line) => normalize(tidyQuote(normalize(line))) === needle);
}

/**
 * Turn the AI's proposals into checked results, one per requirement, in the job description's order.
 * A claimed match whose quote isn't really in the résumé becomes a gap.
 */
export function applyVerification(
	requirements: Requirement[],
	aiMatches: AiMatch[],
	resume: string,
): VerifiedMatch[] {
	const firstById = new Map<string, AiMatch>();
	for (const match of aiMatches) {
		if (!firstById.has(match.requirementId)) firstById.set(match.requirementId, match);
	}

	return requirements.map((req) => {
		const match = firstById.get(req.id);
		if (!match || match.rating === "gap") {
			return { ...req, rating: "gap", quote: null, evidence: "none" };
		}
		if (!verifyQuote(resume, match.quote)) {
			return {
				...req,
				rating: "gap",
				quote: null,
				evidence: "unverified",
				claimed: { rating: match.rating, quote: match.quote.trim() },
			};
		}
		return { ...req, rating: match.rating, quote: tidyQuote(match.quote), evidence: "verified" };
	});
}

const WEIGHT = { must: 2, nice: 1 } as const;
const CREDIT = { covered: 1, partly: 0.5, gap: 0 } as const;

/** The coverage score (0–100): must-haves count double, a partial match earns half. */
export function scoreCoverage(matches: VerifiedMatch[]) {
	if (matches.length === 0) throw new Error("There are no requirements to score.");
	let earned = 0;
	let possible = 0;
	const counts = { covered: 0, partly: 0, gap: 0 };
	for (const m of matches) {
		earned += WEIGHT[m.importance] * CREDIT[m.rating];
		possible += WEIGHT[m.importance];
		counts[m.rating] += 1;
	}
	return { score: Math.round((earned / possible) * 100), earned, possible, counts };
}
