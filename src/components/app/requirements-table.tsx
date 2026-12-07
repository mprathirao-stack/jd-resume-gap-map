import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "#/components/ui/table";
import type { VerifiedMatch } from "#/lib/gap";
import { EvidenceCell } from "./evidence-cell";
import { ImportanceBadge } from "./importance-badge";
import { RatingBadge } from "./rating-badge";

/**
 * Every requirement in the posting's order, with its checked rating and the evidence for it.
 * A table on wider screens; on a phone, one stacked card per requirement so nothing scrolls sideways.
 */
export function RequirementsTable({ matches }: { matches: VerifiedMatch[] }) {
	return (
		<div className="overflow-hidden rounded-3xl border bg-card">
			<div className="px-7 pt-7 pb-4">
				<h3 className="font-display font-semibold text-lg tracking-tight">Requirement by requirement</h3>
				<p className="mt-1 text-muted-foreground text-sm">
					In the posting's order. Every quote below was checked against the résumé word for word.
				</p>
			</div>
			<ul className="divide-y border-t sm:hidden">
				{matches.map((m) => (
					<li key={m.id} className="space-y-2.5 px-7 py-4">
						<p className="font-medium text-sm">{m.text}</p>
						<div className="flex flex-wrap items-center gap-2">
							<ImportanceBadge importance={m.importance} />
							<RatingBadge rating={m.rating} />
						</div>
						<EvidenceCell match={m} />
					</li>
				))}
			</ul>
			<Table className="hidden sm:table">
				<TableHeader>
					<TableRow>
						<TableHead className="pl-7">Requirement</TableHead>
						<TableHead>Rating</TableHead>
						<TableHead className="pr-7">Evidence from the résumé</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{matches.map((m) => (
						<TableRow key={m.id} className="align-top">
							<TableCell className="max-w-xs whitespace-normal py-4 pl-7">
								<p className="font-medium text-sm">{m.text}</p>
								<div className="mt-1.5">
									<ImportanceBadge importance={m.importance} />
								</div>
							</TableCell>
							<TableCell className="py-4">
								<RatingBadge rating={m.rating} />
							</TableCell>
							<TableCell className="max-w-md whitespace-normal py-4 pr-7">
								<EvidenceCell match={m} />
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
		</div>
	);
}
