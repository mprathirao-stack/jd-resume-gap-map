import { describe, expect, test } from "bun:test";
import type { VerifiedMatch } from "./gap";
import { closestLine, summarizeQuotes } from "./quote-stats";

const req = { text: "SQL", importance: "must" as const };
const verified = (id: string): VerifiedMatch => ({
	id,
	...req,
	rating: "covered",
	quote: "Wrote SQL",
	evidence: "verified",
});
const rejected = (id: string): VerifiedMatch => ({
	id,
	...req,
	rating: "gap",
	quote: null,
	evidence: "unverified",
	claimed: { rating: "partly", quote: "Expert in SQL" },
});
const gap = (id: string): VerifiedMatch => ({ id, ...req, rating: "gap", quote: null, evidence: "none" });

describe("summarizeQuotes", () => {
	test("counts the quotes the model offered and how many the check kept", () => {
		const summary = summarizeQuotes([
			{ name: "a", matches: [verified("r1"), verified("r2"), rejected("r3"), gap("r4")] },
			{ name: "b", matches: [verified("r1"), gap("r2")] },
		]);
		expect(summary.cases).toEqual([
			{ name: "a", requirements: 4, offered: 3, verified: 2, rejected: 1, gaps: 1 },
			{ name: "b", requirements: 2, offered: 1, verified: 1, rejected: 0, gaps: 1 },
		]);
		expect(summary.total).toEqual({ requirements: 6, offered: 4, verified: 3, rejected: 1, gaps: 2 });
		expect(summary.passRatePct).toBe(75);
	});

	test("lists every rejected quote with the case and requirement it came from", () => {
		const summary = summarizeQuotes([{ name: "a", matches: [verified("r1"), rejected("r3")] }]);
		expect(summary.rejections).toEqual([
			{ case: "a", requirementId: "r3", requirement: "SQL", rating: "partly", quote: "Expert in SQL" },
		]);
	});

	test("with no quotes offered there is no pass rate, rather than 0% or 100%", () => {
		expect(summarizeQuotes([{ name: "a", matches: [gap("r1")] }]).passRatePct).toBeNull();
	});
});

describe("closestLine", () => {
	const resume =
		"Jordan Rivera\n• Led a migration of 40 pipelines to Iceberg.\n• Wrote status reports.\nSkills\nSQL, Python";

	test("finds the résumé line sharing the most words with a quote", () => {
		expect(closestLine(resume, "Led the migration of pipelines to Apache Iceberg")).toBe(
			"Led a migration of 40 pipelines to Iceberg.",
		);
	});

	test("says so when no line shares a word", () => {
		expect(closestLine(resume, "Kubernetes clusters")).toBeNull();
	});
});
