import { describe, expect, it } from "bun:test";
import { verifyQuote } from "./gap";
import { SAMPLE_EXPECTATIONS, SAMPLE_JOB, SAMPLE_RESUME } from "./samples";

describe("the sample", () => {
	it("has résumé lines that back the matches the demo should find", () => {
		for (const line of SAMPLE_EXPECTATIONS.evidence) {
			expect(verifyQuote(SAMPLE_RESUME, line)).toBe(true);
		}
	});

	it("leaves real gaps: things the job asks for that the résumé never mentions", () => {
		const job = SAMPLE_JOB.toLowerCase();
		const resume = SAMPLE_RESUME.toLowerCase();
		for (const word of SAMPLE_EXPECTATIONS.gaps) {
			expect(job).toContain(word);
			expect(resume).not.toContain(word);
		}
	});

	it("is labelled as fictional", () => {
		expect(SAMPLE_JOB).toContain("fictional");
	});
});
