import { ShieldAlert } from "lucide-react";
import type { VerifiedMatch } from "#/lib/gap";

/** The résumé line that proves a rating, or why there isn't one. */
export function EvidenceCell({ match }: { match: VerifiedMatch }) {
	if (match.evidence === "verified" && match.quote) {
		return (
			<blockquote className="border-brand/40 border-l-2 pl-3 text-sm leading-relaxed">
				“{match.quote}”
			</blockquote>
		);
	}
	if (match.evidence === "unverified") {
		return (
			<p className="flex items-start gap-1.5 text-muted-foreground text-sm">
				<ShieldAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-chart-3" />
				The AI claimed a match but its quote isn't in the résumé, so it counts as a gap.
			</p>
		);
	}
	return <p className="text-muted-foreground text-sm">Not in the résumé.</p>;
}
