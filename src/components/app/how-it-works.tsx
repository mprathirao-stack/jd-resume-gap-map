import { ChevronDown } from "lucide-react";
import { MAX_REQUIREMENTS } from "#/lib/analyze";
import { RATE_LIMIT } from "#/lib/guardrails";
import { REPO_URL } from "#/lib/site";

const STEPS = [
	[
		"The AI lists the requirements",
		`It reads the posting and lists up to ${MAX_REQUIREMENTS} requirements, each a must-have or a nice-to-have.`,
	],
	[
		"The AI proposes a match",
		"For each one it suggests covered, partly or gap, and copies a line from the résumé as proof.",
	],
	[
		"The code checks every quote",
		"A quote that isn't really in the résumé is thrown out and the requirement counts as a gap. The AI can't raise the score with a made-up line.",
	],
	[
		"The code works out the score",
		"Must-haves count double, nice-to-haves once; covered earns full credit, partly half, a gap nothing. You can check it by hand.",
	],
] as const;

/** A short, closed-by-default explanation of the pipeline, for a visitor who wants to know why to trust it. */
export function HowItWorks() {
	return (
		<details className="group max-w-3xl rounded-3xl border bg-card px-7 py-5">
			<summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold [&::-webkit-details-marker]:hidden">
				How it works: the AI reads, the code judges
				<ChevronDown
					aria-hidden="true"
					className="size-4 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none"
				/>
			</summary>
			<ol className="mt-4 space-y-3 text-sm">
				{STEPS.map(([title, body], i) => (
					<li key={title} className="flex gap-3">
						<span
							aria-hidden="true"
							className="grid size-6 shrink-0 place-items-center rounded-full bg-muted font-semibold text-xs tabular-nums"
						>
							{i + 1}
						</span>
						<p>
							<span className="font-medium">{title}.</span>{" "}
							<span className="text-muted-foreground">{body}</span>
						</p>
					</li>
				))}
			</ol>
			<p className="mt-4 text-muted-foreground text-sm">
				Your text goes to the AI for this one analysis; this app doesn't save it. Each visitor can run{" "}
				{RATE_LIMIT.perMinute} live analyses a minute; the sample is a saved answer and doesn't count.{" "}
				<a
					href={REPO_URL}
					className="font-medium text-foreground underline underline-offset-4 hover:text-brand"
				>
					Read the code
				</a>
				.
			</p>
		</details>
	);
}
