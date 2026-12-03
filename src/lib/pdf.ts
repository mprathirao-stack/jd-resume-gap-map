// Reading a PDF résumé, in the visitor's browser: the file itself never leaves their machine; only
// the text, once they press Analyze. Uses unpdf (MIT), a serverless build of Mozilla's PDF.js.

/** Résumés are rarely over 1 MB; the cap keeps a stray scan or photo album from freezing the tab. */
export const PDF_MAX_BYTES = 5 * 1024 * 1024;

/** A problem worth showing the visitor as is. */
export class PdfError extends Error {}

/** Check a chosen file before reading it. Returns the reason it can't be used, or null. */
export function checkPdfFile(file: { name: string; type: string; size: number }): string | null {
	const looksLikePdf = file.type === "application/pdf" || (file.type === "" && /\.pdf$/i.test(file.name));
	if (!looksLikePdf) return "That's not a PDF. Save the résumé as a PDF, or paste its text.";
	if (file.size === 0) return "That file is empty.";
	if (file.size > PDF_MAX_BYTES) {
		return "That PDF is over 5 MB. Résumés are usually far smaller; try saving it again, or paste the text.";
	}
	return null;
}

/** Tidy extracted text: trimmed lines, single spaces, at most one blank line, pages apart. */
export function tidyPdfText(pages: string[]): string {
	return pages
		.map((page) =>
			page
				.replaceAll("\u0000", "")
				.split("\n")
				.map((line) => line.replace(/[ \t ]+/g, " ").trim())
				.join("\n")
				.replace(/\n{3,}/g, "\n\n")
				.trim(),
		)
		.filter((page) => page.length > 0)
		.join("\n\n");
}

/** Fewer characters than this means the PDF is really an image of text. */
const MIN_TEXT = 20;

/** Read the text out of a PDF. Throws PdfError with a plain reason when it can't. */
export async function pdfToText(bytes: Uint8Array): Promise<{ text: string; pages: number }> {
	// Loaded on first use, so the PDF reader (about 1 MB) isn't part of the page until it's needed.
	const { extractText, getDocumentProxy } = await import("unpdf");
	let result: { totalPages: number; text: string[] };
	try {
		const pdf = await getDocumentProxy(bytes, { verbosity: 0 }); // errors only: no console noise
		result = await extractText(pdf, { mergePages: false });
	} catch (cause) {
		throw new PdfError(
			"That PDF couldn't be read. It may be damaged or password-protected; try pasting the text.",
			{
				cause,
			},
		);
	}
	const text = tidyPdfText(result.text);
	if (text.length < MIN_TEXT) {
		throw new PdfError(
			"That PDF has no text to read: it may be a scan or a photo. Export it from your editor as a PDF, or paste the text.",
		);
	}
	return { text, pages: result.totalPages };
}
