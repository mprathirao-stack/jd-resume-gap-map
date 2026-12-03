import type { Requirement } from "#/lib/gap";
import { cn } from "#/lib/utils";

/** Must-have or nice-to-have, as the job description put it. */
export function ImportanceBadge({ importance }: { importance: Requirement["importance"] }) {
	return (
		<span
			className={cn(
				"inline-flex rounded-full px-2 py-0.5 font-medium text-xs",
				importance === "must" ? "bg-foreground text-background" : "bg-muted text-muted-foreground",
			)}
		>
			{importance === "must" ? "Must-have" : "Nice-to-have"}
		</span>
	);
}
