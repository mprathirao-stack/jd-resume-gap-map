import { Skeleton } from "#/components/ui/skeleton";

/** Shown while the AI reads: the shape of the results to come. */
export function ResultsSkeleton() {
	return (
		<div aria-hidden="true" className="space-y-5">
			<Skeleton className="h-9 w-2/3" />
			<div className="grid gap-5 lg:grid-cols-3">
				<Skeleton className="h-72 rounded-3xl" />
				<Skeleton className="h-72 rounded-3xl lg:col-span-2" />
			</div>
		</div>
	);
}
