import { CircleCheck, CircleDashed, CircleX } from "lucide-react";
import type { Rating } from "#/lib/gap";
import { cn } from "#/lib/utils";

const STYLE: Record<Rating, { label: string; icon: typeof CircleCheck; className: string }> = {
	covered: {
		label: "Covered",
		icon: CircleCheck,
		className: "border-brand/40 bg-brand/10 [&>svg]:text-brand",
	},
	partly: {
		label: "Partly",
		icon: CircleDashed,
		className: "border-chart-3/60 bg-chart-3/15 [&>svg]:text-chart-3",
	},
	gap: {
		label: "Gap",
		icon: CircleX,
		className: "border-destructive/40 bg-destructive/10 [&>svg]:text-destructive",
	},
};

/** A rating as an icon and a word, never colour alone. The text stays dark for contrast. */
export function RatingBadge({ rating }: { rating: Rating }) {
	const { label, icon: Icon, className } = STYLE[rating];
	return (
		<span
			className={cn(
				"inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-medium text-foreground text-xs",
				className,
			)}
		>
			<Icon aria-hidden="true" className="size-3.5" />
			{label}
		</span>
	);
}
