import { describe, expect, it } from "bun:test";
import { recordedAsker } from "./ai-providers";
import { analyze } from "./analyze";
import type { VerifiedMatch } from "./gap";
import { summaryLine, toMarkdown } from "./report";
import { SAMPLE_ANSWERS } from "./sample-answers";
import { SAMPLE_JOB, SAMPLE_RESUME } from "./samples";

const recordedSource = { mode: "recorded" as const, model: "Gemma 4 26B-A4B", recordedOn: "2026-12-03" };

async function sampleResult() {
	const result = await analyze(
		{ jobDescription: SAMPLE_JOB, resume: SAMPLE_RESUME },
		recordedAsker(SAMPLE_ANSWERS.answers),
	);
	return { ...result, source: recordedSource };
}

describe("toMarkdown", () => {
	it("starts with the score and the counts, as on the page", async () => {
		const md = toMarkdown(await sampleResult());
		expect(md.startsWith("# Gap map: 64/100 coverage\n")).toBe(true);
		expect(md).toContain("9 requirements: 4 covered, 2 partly, 3 gaps.");
	});

	it("has one table row per requirement, with its checked quote", async () => {
		const md = toMarkdown(await sampleResult());
		const rows = md
			.split("\n")
			.filter((line) => line.startsWith("| ") && !/^\| (Requirement|---) /.test(line));
		expect(rows).toHaveLength(9);
		expect(md).toContain(
			"| Experience leading migrations to modern table formats like Apache Iceberg or Delta Lake | Must-have | Covered | “Led a migration of 40 batch pipelines from Hive tables to Apache Iceberg” |",
		);
		expect(md).toContain(
			"| Experience with Kubernetes or container platforms | Nice-to-have | Gap | Not in the résumé. |",
		);
	});

	it("lists what to add, must-haves first, and says where the answer came from", async () => {
		const md = toMarkdown(await sampleResult());
		expect(md).toContain(
			"## What to add or make explicit\n\n- Nice-to-have: Experience in insurance or financial services",
		);
		expect(md).toContain("a replayed answer Gemma 4 26B-A4B gave on 2026-12-03");
	});

	it("says when the AI's quote was thrown out, and keeps the table intact when text has pipes or line breaks", () => {
		const match: VerifiedMatch = {
			id: "r1",
			text: "SQL | Python\nand dbt",
			importance: "must",
			rating: "gap",
			quote: null,
			evidence: "unverified",
			claimed: { rating: "covered", quote: "Wrote dbt models" },
		};
		const md = toMarkdown({
			matches: [match],
			coverage: { score: 0, earned: 0, possible: 2, counts: { covered: 0, partly: 0, gap: 1 } },
			advice: [{ requirementId: "r1", kind: "unclear", importance: "must", text: match.text }],
			source: { mode: "workers-ai", model: "@cf/google/gemma-4-26b-a4b-it" },
		});
		expect(md).toContain(
			"| SQL \\| Python and dbt | Must-have | Gap | The AI quoted “Wrote dbt models”, but that isn't in the résumé. |",
		);
		expect(md).toContain("1 requirement: 0 covered, 0 partly, 1 gap.");
		expect(md).toContain("A live answer from @cf/google/gemma-4-26b-a4b-it");
	});
});

describe("summaryLine", () => {
	it("uses the singular for one requirement or one gap", () => {
		expect(summaryLine({ covered: 4, partly: 2, gap: 3 })).toBe(
			"9 requirements: 4 covered, 2 partly, 3 gaps",
		);
		expect(summaryLine({ covered: 0, partly: 0, gap: 1 })).toBe("1 requirement: 0 covered, 0 partly, 1 gap");
	});
});
