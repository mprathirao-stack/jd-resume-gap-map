// The finished analysis as plain text: the page's headline, and a Markdown copy a visitor can paste
// into notes, an email or a GitHub issue. Plain functions, so they're tested without a browser.

import type { AiMode } from "./ai-providers";
import type { Advice, AnalysisResult } from "./analyze";
import type { Rating, VerifiedMatch } from "./gap";

/** Where the answers came from (the same shape the server reports). */
export type ReportSource = { mode: AiMode; model: string; recordedOn?: string };

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** "9 requirements: 4 covered, 2 partly, 3 gaps", with "1 requirement" and "1 gap" in the singular. */
export function summaryLine(counts: Record<Rating, number>): string {
	const total = counts.covered + counts.partly + counts.gap;
	return `${plural(total, "requirement", "requirements")}: ${counts.covered} covered, ${counts.partly} partly, ${plural(counts.gap, "gap", "gaps")}`;
}

const IMPORTANCE = { must: "Must-have", nice: "Nice-to-have" } as const;
const RATING = { covered: "Covered", partly: "Partly", gap: "Gap" } as const;

/** One table cell: a pipe would start a new column and a line break would end the row. */
const cell = (text: string) => text.replace(/\s+/g, " ").replaceAll("|", "\\|").trim();

function evidence(m: VerifiedMatch): string {
	if (m.evidence === "verified" && m.quote) return `“${m.quote}”`;
	if (m.evidence === "unverified" && m.claimed) {
		return `The AI quoted “${m.claimed.quote}”, but that isn't in the résumé.`;
	}
	return "Not in the résumé.";
}

function adviceLine(a: Advice): string {
	const why =
		a.kind === "unclear"
			? "there may be related experience, but no line says it plainly"
			: "nothing in the résumé shows this";
	return `- ${IMPORTANCE[a.importance]}: ${cell(a.text)} (${why})`;
}

function sourceLine(source: ReportSource): string {
	return source.mode === "recorded"
		? `Recorded answer: a replayed answer ${source.model} gave on ${source.recordedOn}.`
		: `A live answer from ${source.model}.`;
}

/** The whole result as Markdown: score, counts, the requirement table and what to add. */
export function toMarkdown(result: AnalysisResult & { source: ReportSource }): string {
	const { coverage, matches, advice, source } = result;
	const lines = [
		`# Gap map: ${coverage.score}/100 coverage`,
		"",
		`${summaryLine(coverage.counts)}.`,
		`${sourceLine(source)} Every quote was checked against the résumé by code, and the code worked out the score: must-haves count double, a partial match earns half.`,
		"",
		"| Requirement | Importance | Rating | Evidence from the résumé |",
		"| --- | --- | --- | --- |",
		...matches.map(
			(m) => `| ${cell(m.text)} | ${IMPORTANCE[m.importance]} | ${RATING[m.rating]} | ${cell(evidence(m))} |`,
		),
		"",
		"## What to add or make explicit",
		"",
		...(advice.length === 0 ? ["Nothing: every requirement has evidence."] : advice.map(adviceLine)),
		"",
	];
	return lines.join("\n");
}
