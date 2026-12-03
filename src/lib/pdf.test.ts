import { describe, expect, it } from "bun:test";
import { checkPdfFile, PDF_MAX_BYTES, PdfError, pdfToText, tidyPdfText } from "./pdf";
import { makeTextPdf } from "./test-pdf";

describe("checkPdfFile", () => {
	const ok = { name: "resume.pdf", type: "application/pdf", size: 120_000 };

	it("accepts a PDF of a reasonable size", () => {
		expect(checkPdfFile(ok)).toBeNull();
		expect(checkPdfFile({ ...ok, type: "" })).toBeNull(); // some systems leave the type blank
	});

	it("refuses other file types, empty files and files over the limit", () => {
		expect(checkPdfFile({ ...ok, name: "resume.docx", type: "application/msword" })).toBe(
			"That's not a PDF. Save the résumé as a PDF, or paste its text.",
		);
		expect(checkPdfFile({ ...ok, size: 0 })).toBe("That file is empty.");
		expect(checkPdfFile({ ...ok, size: PDF_MAX_BYTES + 1 })).toBe(
			"That PDF is over 5 MB. Résumés are usually far smaller; try saving it again, or paste the text.",
		);
	});
});

describe("tidyPdfText", () => {
	it("trims lines, squeezes spaces and keeps at most one blank line", () => {
		expect(tidyPdfText(["  Jordan   Rivera \n\n\n\nTechnical\u0000 Program Manager  "])).toBe(
			"Jordan Rivera\n\nTechnical Program Manager",
		);
	});

	it("puts a blank line between pages", () => {
		expect(tidyPdfText(["Page one", "Page two"])).toBe("Page one\n\nPage two");
	});
});

describe("pdfToText", () => {
	it("reads the text of every page", async () => {
		const pdf = makeTextPdf([
			["Jordan Rivera", "Technical Program Manager (2021-present)"],
			["Led a migration of 40 batch pipelines from Hive tables to Apache Iceberg."],
		]);
		const { text, pages } = await pdfToText(pdf);
		expect(pages).toBe(2);
		expect(text).toContain("Jordan Rivera");
		expect(text).toContain("Technical Program Manager (2021-present)");
		expect(text).toContain("Led a migration of 40 batch pipelines from Hive tables to Apache Iceberg.");
	});

	it("explains when a PDF has no text to read (a scan or a photo)", async () => {
		await expect(pdfToText(makeTextPdf([[]]))).rejects.toThrow(PdfError);
		await expect(pdfToText(makeTextPdf([[]]))).rejects.toThrow("no text to read");
	});

	it("explains when the file isn't a readable PDF", async () => {
		const junk = new TextEncoder().encode("%PDF-1.4 this is not really a pdf");
		await expect(pdfToText(junk)).rejects.toThrow("couldn't be read");
	});
});
