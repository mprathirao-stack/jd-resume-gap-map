import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { verifyQuote } from "../src/lib/gap";
import { SAMPLE_EXPECTATIONS, SAMPLE_RESUME } from "../src/lib/samples";
import { makeTextPdf } from "../src/lib/test-pdf";

/** Open a page and wait until React is running, so clicks and typing work. */
const open = async (page: Page, path = "/") => {
	await page.goto(path);
	await page.locator("html.hydrated").waitFor();
};

/** Load the sample and analyze it (the dev server replays the recorded answer). */
const analyzeSample = async (page: Page) => {
	await page.getByRole("button", { name: "Try the sample" }).click();
	await page.getByRole("button", { name: "Analyze the fit" }).click();
	await expect(page.getByRole("heading", { level: 2 })).toBeVisible({ timeout: 30_000 });
};

test("the sample shows every requirement with checked evidence and a score", async ({ page }) => {
	await open(page);
	await analyzeSample(page);

	await expect(page.getByRole("heading", { level: 2 })).toHaveText(
		"9 requirements: 4 covered, 2 partly, 3 gaps",
	);
	await expect(page.getByText("64/100", { exact: true })).toBeVisible();
	await expect(page.getByText(/Offline demo: this replays an answer/)).toBeVisible();

	const table = page.getByRole("table");
	await expect(table.getByRole("row")).toHaveCount(10); // header + 9 requirements
	await expect(
		table.getByText("“Led a migration of 40 batch pipelines from Hive tables to Apache Iceberg”"),
	).toBeVisible();
	await expect(table.getByRole("row", { name: /Kubernetes/ }).getByText("Not in the résumé.")).toBeVisible();

	// Focus moves to the results, for keyboard and screen-reader users.
	await expect(page.getByRole("heading", { level: 2 })).toBeFocused();
});

test("on a phone, the results fit the screen: one card per requirement, no sideways scrolling", async ({
	page,
}) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await open(page);
	await analyzeSample(page);

	await expect(page.getByRole("table")).toBeHidden();
	await expect(
		page.getByRole("listitem").filter({ hasText: "Kubernetes" }).getByText("Not in the résumé."),
	).toBeVisible();
	const sideways = await page.evaluate(
		() => document.documentElement.scrollWidth - document.documentElement.clientWidth,
	);
	expect(sideways).toBe(0);
});

test("Copy as Markdown puts the score and every requirement on the clipboard", async ({ page, context }) => {
	await context.grantPermissions(["clipboard-read", "clipboard-write"]);
	await open(page);
	await analyzeSample(page);
	await page.getByRole("button", { name: "Copy as Markdown" }).click();
	await expect(page.getByRole("status").filter({ hasText: "Copied" })).toBeVisible();
	const copied = await page.evaluate(() => navigator.clipboard.readText());
	expect(copied).toMatch(/^# Gap map: 64\/100 coverage\n/);
	expect(copied).toContain(
		"| Experience with Kubernetes or container platforms | Nice-to-have | Gap | Not in the résumé. |",
	);
});

test("How it works opens to explain the checks, and every page links to the source code", async ({
	page,
}) => {
	await open(page);
	const steps = page.getByText("The code checks every quote.");
	await expect(steps).toBeHidden();
	await page.getByText("How it works: the AI reads, the code judges").click();
	await expect(steps).toBeVisible();
	await expect(page.getByRole("link", { name: "Source code on GitHub" })).toHaveAttribute(
		"href",
		"https://github.com/mprathirao-stack/jd-resume-gap-map",
	);
	await open(page, "/no-such-page");
	await expect(page.getByRole("link", { name: "Source code on GitHub" })).toBeVisible();
});

test("the advice lists the gaps", async ({ page }) => {
	await open(page);
	await analyzeSample(page);
	const advice = page.getByRole("region", { name: "What to add or make explicit" });
	for (const gap of ["insurance", "lineage", "Kubernetes"]) {
		await expect(advice.getByText(new RegExp(gap))).toBeVisible();
	}
});

test("text that's too short is refused before anything is sent", async ({ page }) => {
	await open(page);
	await page.getByLabel("Job description").fill("Senior TPM");
	await page.getByLabel("Résumé", { exact: true }).fill("Some résumé");
	await page.getByRole("button", { name: "Analyze the fit" }).click();
	await expect(page.getByRole("alert")).toHaveText("The job description is too short to analyze.");
});

test("offline, your own text gets a clear explanation instead of a result", async ({ page }) => {
	await open(page);
	await page.getByLabel("Job description").fill("A real posting. ".repeat(10));
	await page.getByLabel("Résumé", { exact: true }).fill("A real résumé. ".repeat(10));
	await page.getByRole("button", { name: "Analyze the fit" }).click();
	await expect(page.getByRole("alert")).toContainText("it can only analyze the sample");
});

test("Clear empties both boxes", async ({ page }) => {
	await open(page);
	await page.getByRole("button", { name: "Try the sample" }).click();
	await page.getByRole("button", { name: "Clear" }).click();
	await expect(page.getByLabel("Job description")).toHaveValue("");
	await expect(page.getByLabel("Résumé", { exact: true })).toHaveValue("");
});

test("a PDF résumé is read in the browser, and its text still passes the quote checks", async ({
	page,
	browser,
}) => {
	// A real-world PDF: Chromium prints the sample résumé, bullets and dashes included.
	const printer = await browser.newPage();
	await printer.setContent(
		`<pre style="font: 11pt Helvetica, Arial, sans-serif; white-space: pre-wrap">${SAMPLE_RESUME.replace(/[<&]/g, (c) => (c === "<" ? "&lt;" : "&amp;"))}</pre>`,
	);
	const pdf = await printer.pdf({ format: "Letter" });
	await printer.close();

	await open(page);
	await page
		.getByLabel("Résumé PDF")
		.setInputFiles({ name: "resume.pdf", mimeType: "application/pdf", buffer: pdf });
	await expect(page.getByRole("status")).toContainText("Read 1 page from resume.pdf");

	const text = await page.getByLabel("Résumé", { exact: true }).inputValue();
	expect(text).toContain("Jordan Rivera");
	for (const line of SAMPLE_EXPECTATIONS.evidence) expect(verifyQuote(text, line)).toBe(true);
});

test("a PDF with no text (a scan) is explained, and the box is left alone", async ({ page }) => {
	await open(page);
	await page.getByLabel("Résumé", { exact: true }).fill("My pasted résumé");
	await page.getByLabel("Résumé PDF").setInputFiles({
		name: "scan.pdf",
		mimeType: "application/pdf",
		buffer: Buffer.from(makeTextPdf([[]])),
	});
	await expect(page.getByRole("alert")).toContainText("no text to read");
	await expect(page.getByLabel("Résumé", { exact: true })).toHaveValue("My pasted résumé");
});

test("a file that isn't a PDF is refused", async ({ page }) => {
	await open(page);
	await page.getByLabel("Résumé PDF").setInputFiles({
		name: "resume.docx",
		mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
		buffer: Buffer.from("not a pdf"),
	});
	await expect(page.getByRole("alert")).toHaveText(
		"That's not a PDF. Save the résumé as a PDF, or paste its text.",
	);
});

test("the theme button reaches dark mode", async ({ page }) => {
	await open(page);
	const toggle = page.getByRole("button", { name: /Theme/ });
	// light → dark → system: at most two clicks from any starting point
	for (let i = 0; i < 3 && !(await page.locator("html.dark").count()); i++) await toggle.click();
	await expect(page.locator("html")).toHaveClass(/dark/);
});

test("an unknown address shows the not-found page", async ({ page }) => {
	await open(page, "/no-such-page");
	await expect(page.getByRole("heading", { level: 1 })).toHaveText("This page doesn't exist");
	await page.getByRole("link", { name: "Back to the home page" }).click();
	await expect(page).toHaveURL("/");
});

for (const colorScheme of ["light", "dark"] as const) {
	test(`no accessibility problems axe can find, with results showing (${colorScheme})`, async ({ page }) => {
		// Reduced motion: nothing mid-animation, so colours measure true.
		await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
		await open(page);
		await analyzeSample(page);
		const results = await new AxeBuilder({ page }).analyze();
		expect(results.violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target.join(" ")}`))).toEqual(
			[],
		);
	});
}
