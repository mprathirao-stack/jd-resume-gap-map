import { describe, expect, it } from "bun:test";
import { type AiMatch, applyVerification, type Requirement, scoreCoverage, verifyQuote } from "./gap";

const resume = `Jordan Lee — Technical Program Manager
• Led a migration of 40 batch pipelines to Apache Iceberg, cutting   storage cost by 25%.
• Ran weekly risk reviews with engineering, security and finance leads.
Skills: SQL, Python, Airflow, AWS`;

const reqs: Requirement[] = [
	{ id: "r1", text: "Experience with data lake table formats", importance: "must" },
	{ id: "r2", text: "Stakeholder management across functions", importance: "must" },
	{ id: "r3", text: "Kubernetes", importance: "nice" },
];

describe("verifyQuote", () => {
	it("finds a quote that is really in the résumé", () => {
		expect(verifyQuote(resume, "Led a migration of 40 batch pipelines to Apache Iceberg")).toBe(true);
	});

	it("ignores differences in case, spacing, bullets and dash or quote styles", () => {
		expect(verifyQuote(resume, "cutting storage cost by 25%")).toBe(true);
		expect(verifyQuote(resume, "• ran weekly RISK reviews")).toBe(true);
		expect(verifyQuote("Built an end–to–end “golden” dataset", 'end-to-end "golden" dataset')).toBe(true);
	});

	it("rejects a quote the résumé doesn't contain", () => {
		expect(verifyQuote(resume, "Managed a team of 12 engineers")).toBe(false);
	});

	it("accepts a quote the model wrapped in quote marks or ended with a full stop", () => {
		expect(verifyQuote(resume, '"Led a migration of 40 batch pipelines"')).toBe(true);
		expect(verifyQuote(resume, "“Ran weekly risk reviews with engineering”")).toBe(true);
		expect(verifyQuote(resume, "Led a migration of 40 batch pipelines.")).toBe(true);
	});

	it("ignores invisible characters a PDF can leave in the text (soft hyphens, zero-width spaces)", () => {
		expect(
			verifyQuote("Led a migra\u00ADtion of 40 batch\u200B pipelines", "migration of 40 batch pipelines"),
		).toBe(true);
	});

	it("still rejects a quote that only matches once its middle is changed", () => {
		expect(verifyQuote(resume, '"Led a migration of 400 batch pipelines"')).toBe(false);
	});

	it("rejects quotes too short to count as evidence", () => {
		expect(verifyQuote(resume, "SQL")).toBe(false);
		expect(verifyQuote(resume, "   ")).toBe(false);
	});

	describe("a short quote that is a whole line of the résumé", () => {
		const withCerts = `${resume}
Certifications
• PMP
CISM.
AWS Certified Cloud Practitioner`;

		it("counts, so a certification on its own line isn't lost", () => {
			expect(verifyQuote(withCerts, "PMP")).toBe(true);
			expect(verifyQuote(withCerts, '"cism"')).toBe(true); // case, quote marks and a full stop forgiven
		});

		it("doesn't count when it is only part of a line, even a whole list entry", () => {
			expect(verifyQuote(withCerts, "SQL")).toBe(false); // in "Skills: SQL, Python, Airflow, AWS"
			expect(verifyQuote(withCerts, "AWS")).toBe(false);
			expect(verifyQuote("Certifications: PMP, CISM", "PMP")).toBe(false);
		});

		it("still needs at least two characters", () => {
			expect(verifyQuote("R\nPython", "R")).toBe(false);
		});
	});
});

describe("applyVerification", () => {
	it("keeps a rating whose quote is real", () => {
		const ai: AiMatch[] = [
			{ requirementId: "r1", rating: "covered", quote: "migration of 40 batch pipelines to Apache Iceberg" },
		];
		const [first] = applyVerification(reqs, ai, resume);
		expect(first).toMatchObject({ id: "r1", rating: "covered", evidence: "verified" });
	});

	it("downgrades a rating with an invented quote to a gap, marked unverified", () => {
		const ai: AiMatch[] = [
			{ requirementId: "r2", rating: "covered", quote: "Managed stakeholders at 5 companies" },
		];
		const result = applyVerification(reqs, ai, resume);
		expect(result[1]).toMatchObject({ id: "r2", rating: "gap", evidence: "unverified", quote: null });
	});

	it("keeps what the AI claimed for an unverified match, so the page can show what was thrown out", () => {
		const ai: AiMatch[] = [
			{ requirementId: "r2", rating: "partly", quote: "Managed stakeholders at 5 companies" },
		];
		const result = applyVerification(reqs, ai, resume);
		expect(result[1]?.claimed).toEqual({ rating: "partly", quote: "Managed stakeholders at 5 companies" });
		expect(result[0]?.claimed).toBeUndefined();
	});

	it("shows a verified quote without the quote marks the model wrapped it in", () => {
		const ai: AiMatch[] = [
			{ requirementId: "r1", rating: "covered", quote: ' "Led a migration of 40 batch pipelines" ' },
		];
		expect(applyVerification(reqs, ai, resume)[0]?.quote).toBe("Led a migration of 40 batch pipelines");
	});

	it("treats a requirement the AI skipped as a gap with no evidence", () => {
		const result = applyVerification(reqs, [], resume);
		expect(result.map((m) => m.rating)).toEqual(["gap", "gap", "gap"]);
		expect(result.every((m) => m.evidence === "none")).toBe(true);
	});

	it("drops the quote on a gap and ignores answers for unknown requirements", () => {
		const ai: AiMatch[] = [
			{ requirementId: "r3", rating: "gap", quote: "Skills: SQL, Python, Airflow" },
			{ requirementId: "nope", rating: "covered", quote: "Skills: SQL, Python, Airflow" },
		];
		const result = applyVerification(reqs, ai, resume);
		expect(result).toHaveLength(3);
		expect(result[2]).toMatchObject({ rating: "gap", quote: null, evidence: "none" });
	});

	it("uses the first answer when the AI rates a requirement twice", () => {
		const ai: AiMatch[] = [
			{ requirementId: "r1", rating: "partly", quote: "storage cost by 25%" },
			{ requirementId: "r1", rating: "covered", quote: "Apache Iceberg, cutting" },
		];
		expect(applyVerification(reqs, ai, resume)[0]?.rating).toBe("partly");
	});
});

describe("scoreCoverage", () => {
	it("weights must-haves double and partly as half", () => {
		const ai: AiMatch[] = [
			{ requirementId: "r1", rating: "covered", quote: "Apache Iceberg, cutting storage" },
			{ requirementId: "r2", rating: "partly", quote: "weekly risk reviews with engineering" },
			{ requirementId: "r3", rating: "gap", quote: "" },
		];
		// earned 2*1 + 2*0.5 + 1*0 = 3 of a possible 2 + 2 + 1 = 5 → 60%
		expect(scoreCoverage(applyVerification(reqs, ai, resume))).toEqual({
			score: 60,
			earned: 3,
			possible: 5,
			counts: { covered: 1, partly: 1, gap: 1 },
		});
	});

	it("refuses to score when there are no requirements", () => {
		expect(() => scoreCoverage([])).toThrow();
	});
});
