import { Link } from "@tanstack/react-router";
import { ThemeToggle } from "#/components/theme-toggle";

export function SiteHeader() {
	return (
		<header id="top" className="border-b">
			<div className="mx-auto flex max-w-6xl items-center gap-6 px-6 py-3">
				<Link to="/" className="flex items-center gap-2 font-semibold tracking-tight">
					<span
						aria-hidden="true"
						className="grid size-7 place-items-center rounded-lg bg-brand text-brand-foreground"
					>
						<svg
							aria-hidden="true"
							viewBox="0 0 24 24"
							className="size-4"
							fill="none"
							stroke="currentColor"
							strokeWidth={2}
							strokeLinecap="round"
							strokeLinejoin="round"
						>
							<path d="m3 17 2 2 4-4" />
							<path d="m3 7 2 2 4-4" />
							<path d="M13 6h8" />
							<path d="M13 12h8" />
							<path d="M13 18h8" />
						</svg>
					</span>
					JD to Résumé Gap Map
				</Link>
				<div className="ml-auto flex items-center gap-2">
					<ThemeToggle />
				</div>
			</div>
		</header>
	);
}
