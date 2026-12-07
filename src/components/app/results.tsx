import { useEffect, useRef } from "react";
import { summaryLine } from "#/lib/report";
import type { FitResult } from "#/server/analyze";
import { AdviceList } from "./advice-list";
import { CopyMarkdown } from "./copy-markdown";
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

	return (
		<section aria-labelledby="results-heading" className="space-y-5">
			<div>
				<h2
					id="results-heading"
					ref={heading}
					tabIndex={-1}
					className="font-display font-semibold text-3xl tracking-tight outline-none md:text-4xl"
				>
					{summaryLine(result.coverage.counts)}
				</h2>
				<div className="mt-3 space-y-3">
					<SourceNote source={result.source} />
					<CopyMarkdown result={result} />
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
