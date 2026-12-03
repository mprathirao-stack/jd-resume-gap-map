import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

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
	await page.getByLabel("Résumé").fill("Some résumé");
	await page.getByRole("button", { name: "Analyze the fit" }).click();
	await expect(page.getByRole("alert")).toHaveText("The job description is too short to analyze.");
});

test("offline, your own text gets a clear explanation instead of a result", async ({ page }) => {
	await open(page);
	await page.getByLabel("Job description").fill("A real posting. ".repeat(10));
	await page.getByLabel("Résumé").fill("A real résumé. ".repeat(10));
	await page.getByRole("button", { name: "Analyze the fit" }).click();
	await expect(page.getByRole("alert")).toContainText("it can only analyze the sample");
});

test("Clear empties both boxes", async ({ page }) => {
	await open(page);
	await page.getByRole("button", { name: "Try the sample" }).click();
	await page.getByRole("button", { name: "Clear" }).click();
	await expect(page.getByLabel("Job description")).toHaveValue("");
	await expect(page.getByLabel("Résumé")).toHaveValue("");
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
