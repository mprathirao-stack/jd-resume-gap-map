import { REPO_URL } from "#/lib/site";

/** Every page ends with where the code lives and what happens to the visitor's text. */
export function SiteFooter() {
	return (
		<footer className="border-t">
			<div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-6 text-muted-foreground text-sm sm:flex-row sm:items-center sm:justify-between">
				<p>This app saves nothing you paste or upload. PDFs are read in your browser.</p>
				<p>
					<a
						href={REPO_URL}
						className="font-medium text-foreground underline underline-offset-4 hover:text-brand"
					>
						Source code on GitHub
					</a>{" "}
					· MIT licence
				</p>
			</div>
		</footer>
	);
}
