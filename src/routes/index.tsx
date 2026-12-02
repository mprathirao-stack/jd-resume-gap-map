import { createFileRoute } from "@tanstack/react-router";
import { Landing } from "#/components/site/landing";
import { getGreeting } from "#/server/greeting";

export const Route = createFileRoute("/")({
	// The loader runs on the server for the first page load, so the HTML arrives already filled in.
	loader: () => getGreeting({ data: { name: "world" } }),
	component: Home,
});

function Home() {
	const { message, renderedAt } = Route.useLoaderData();
	return (
		<Landing
			message={message}
			description="Paste a job description and a résumé to see which requirements are covered, partly covered or missing, with the evidence for each."
			footnote={
				<>
					Rendered on the server at <time dateTime={renderedAt}>{renderedAt}</time>. Edit
					src/routes/index.tsx.
				</>
			}
		/>
	);
}
