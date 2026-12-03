/**
 * Builds a small, valid PDF in memory, for tests: one page per entry, each line of text drawn in
 * Helvetica. An empty page list item gives a page with no text (like a scanned image).
 */
export function makeTextPdf(pages: string[][]): Uint8Array {
	const escapeText = (s: string) => s.replace(/[\\()]/g, (c) => `\\${c}`);
	const objects: string[] = [];
	const add = (body: string) => objects.push(body); // the new length is the object number (from 1)

	const catalog = add("<< /Type /Catalog /Pages 2 0 R >>");
	const pagesId = add(""); // filled in once the pages exist
	const font = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
	const pageIds = pages.map((lines) => {
		const draw = lines.map((line, i) => `${i === 0 ? "" : "0 -16 Td "}(${escapeText(line)}) Tj`).join("\n");
		const stream = lines.length ? `BT /F1 12 Tf 72 740 Td\n${draw}\nET` : "";
		const content = add(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
		return add(
			`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 612 792] /Contents ${content} 0 R /Resources << /Font << /F1 ${font} 0 R >> >> >>`,
		);
	});
	objects[pagesId - 1] =
		`<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`;

	let pdf = "%PDF-1.4\n";
	const offsets = objects.map((body, i) => {
		const at = pdf.length;
		pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
		return at;
	});
	const xref = pdf.length;
	pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
	for (const at of offsets) pdf += `${String(at).padStart(10, "0")} 00000 n \n`;
	pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalog} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
	return new TextEncoder().encode(pdf);
}
