import { useId } from "react";
import type { FitResult } from "#/server/analyze";
import { ImportanceBadge } from "./importance-badge";

/** What to add or make explicit, must-haves first. */
export function AdviceList({ advice }: { advice: FitResult["advice"] }) {
	const headingId = useId();
	return (
		<section aria-labelledby={headingId} className="rounded-3xl border bg-card p-7">
			<h3 id={headingId} className="font-display font-semibold text-lg tracking-tight">
				What to add or make explicit
			</h3>
			{advice.length === 0 ? (
				<p className="mt-3 text-muted-foreground text-sm">Nothing: every requirement has evidence.</p>
			) : (
				<ul className="mt-4 space-y-3">
					{advice.map((a) => (
						<li key={a.requirementId} className="text-sm">
							<div className="flex items-center gap-2">
								<ImportanceBadge importance={a.importance} />
							</div>
							<p className="mt-1.5 font-medium">{a.text}</p>
							<p className="text-muted-foreground">
								{a.kind === "unclear"
									? "There may be related experience, but no line says it plainly. Say it in words a recruiter would search for."
									: "Nothing in the résumé shows this. Add it if it's true, or expect the question in an interview."}
							</p>
						</li>
					))}
				</ul>
			)}
		</section>
	);
}
