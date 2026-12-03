import { useEffect, useRef } from "react";
import type { FitResult } from "#/server/analyze";
import { AdviceList } from "./advice-list";
import { RequirementsTable } from "./requirements-table";
import { ScoreCard } from "./score-card";
import { SourceNote } from "./source-note";

/** The finished analysis: score and advice beside the requirement-by-requirement table. */
export function Results({ result }: { result: FitResult }) {
	const heading = useRef<HTMLHeadingElement>(null);
	// Move focus to the results so keyboard and screen-reader users land on them.
	useEffect(() => {
		heading.current?.focus();
	}, []);

	const { covered, partly, gap } = result.coverage.counts;
	return (
		<section aria-labelledby="results-heading" className="space-y-5">
			<div>
				<h2
					id="results-heading"
					ref={heading}
					tabIndex={-1}
					className="font-semibold text-3xl tracking-tight outline-none md:text-4xl"
				>
					{result.matches.length} requirements: {covered} covered, {partly} partly, {gap} gaps
				</h2>
				<div className="mt-3">
					<SourceNote source={result.source} />
				</div>
			</div>
			<div className="grid gap-5 lg:grid-cols-3">
				<div className="min-w-0 space-y-5">
					<ScoreCard coverage={result.coverage} />
					<AdviceList advice={result.advice} />
				</div>
				<div className="min-w-0 lg:col-span-2">
					<RequirementsTable matches={result.matches} />
				</div>
			</div>
		</section>
	);
}
