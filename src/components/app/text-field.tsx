import { type ReactNode, useId } from "react";
import { Label } from "#/components/ui/label";
import { Textarea } from "#/components/ui/textarea";

/** A labelled text box with a character count against its limit. */
export function TextField({
	label,
	hint,
	value,
	onChange,
	max,
	placeholder,
	action,
}: {
	label: string;
	hint: string;
	value: string;
	onChange: (value: string) => void;
	max: number;
	placeholder: string;
	/** Something to offer beside the hint, such as an upload button. */
	action?: ReactNode;
}) {
	const id = useId();
	const over = value.length > max;
	return (
		<div className="flex flex-col gap-2">
			<div className="flex items-baseline justify-between gap-3">
				<Label htmlFor={id} className="text-[13px]">
					{label}
				</Label>
				<span
					id={`${id}-count`}
					className={
						over ? "text-destructive text-xs tabular-nums" : "text-muted-foreground text-xs tabular-nums"
					}
				>
					{value.length.toLocaleString()} / {max.toLocaleString()}
				</span>
			</div>
			<div className="flex min-h-8 items-start justify-between gap-3">
				<p id={`${id}-hint`} className="pt-1 text-muted-foreground text-xs">
					{hint}
				</p>
				{action}
			</div>
			<Textarea
				id={id}
				value={value}
				onChange={(e) => onChange(e.target.value)}
				placeholder={placeholder}
				aria-describedby={`${id}-hint ${id}-count`}
				aria-invalid={over || undefined}
				className="h-80 resize-y bg-card text-sm leading-relaxed"
			/>
		</div>
	);
}
