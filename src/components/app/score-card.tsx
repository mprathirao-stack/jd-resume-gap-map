import { Progress } from "#/components/ui/progress";
import type { FitResult } from "#/server/analyze";

/** The coverage score, how it splits, and how it's worked out. */
export function ScoreCard({ coverage }: { coverage: FitResult["coverage"] }) {
	const { score, counts } = coverage;
	return (
		<div className="rounded-3xl border bg-card p-7">
			<p className="font-semibold text-[13px]">Coverage</p>
			<p className="mt-2 font-display font-semibold text-5xl tabular-nums tracking-tight">
				{score}
				<span className="font-normal text-2xl text-muted-foreground">/100</span>
			</p>
			<Progress value={score} aria-label={`Coverage ${score} out of 100`} className="mt-4 h-2" />
			<dl className="mt-5 grid grid-cols-3 gap-3 text-center">
				{(
					[
						["Covered", counts.covered],
						["Partly", counts.partly],
						["Gaps", counts.gap],
					] as const
				).map(([label, n]) => (
					<div key={label} className="rounded-2xl bg-muted/60 py-3">
						<dt className="text-muted-foreground text-xs">{label}</dt>
						<dd className="font-semibold text-xl tabular-nums">{n}</dd>
					</div>
				))}
			</dl>
			<p className="mt-5 text-muted-foreground text-sm leading-relaxed">
				Must-haves count double, nice-to-haves once. A partial match earns half. The code works this out from
				the checked ratings, not the AI.
			</p>
		</div>
	);
}
