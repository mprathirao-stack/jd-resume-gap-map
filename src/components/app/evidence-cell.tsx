import { ShieldAlert } from "lucide-react";
import type { VerifiedMatch } from "#/lib/gap";

/** The résumé line that proves a rating, or why there isn't one. */
export function EvidenceCell({ match }: { match: VerifiedMatch }) {
	if (match.evidence === "verified" && match.quote) {
		return (
			<blockquote className="text-sm leading-relaxed">
				{/* Highlighted like a marker on paper: the code found these exact words in the résumé. */}
				<mark className="box-decoration-clone rounded-sm bg-highlight/60 px-1 py-0.5 text-foreground dark:bg-highlight/30">
					“{match.quote}”
				</mark>
			</blockquote>
		);
	}
	if (match.evidence === "unverified") {
		return (
			<p className="flex items-start gap-1.5 text-muted-foreground text-sm">
				<ShieldAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-chart-3" />
				<span>
					{match.claimed ? (
						<>
							The AI rated this {match.claimed.rating} and quoted “{match.claimed.quote}”, but that isn't in
							the résumé, so it counts as a gap.
						</>
					) : (
						"The AI claimed a match but its quote isn't in the résumé, so it counts as a gap."
					)}
				</span>
			</p>
		);
	}
	return <p className="text-muted-foreground text-sm">Not in the résumé.</p>;
}
