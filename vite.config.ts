import { existsSync, readFileSync } from "node:fs";
import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";

/**
 * AI_MODE from `.dev.vars`. Only Workers AI needs the remote Cloudflare connection (and a login);
 * the recorded and OpenAI-compatible modes run fully offline. Unset means Workers AI, as in production.
 */
function devAiMode() {
	if (!existsSync(".dev.vars")) return "workers-ai";
	const line = readFileSync(".dev.vars", "utf8").match(/^AI_MODE=(.*)$/m);
	return line?.[1]?.trim().replace(/^"|"$/g, "") || "workers-ai";
}

export default defineConfig({
	resolve: { tsconfigPaths: true },
	// PORT lets a second copy run beside the first; normally it's 3000.
	server: { port: Number(process.env.PORT ?? 3000), strictPort: true },
	plugins: [
		// inspectorPort: where VS Code's debugger attaches to the server code (.vscode/launch.json).
		// Each project has its own, so two projects running at once don't take each other's.
		cloudflare({
			viteEnvironment: { name: "ssr" },
			inspectorPort: 9259,
			remoteBindings: devAiMode() === "workers-ai",
		}),
		tailwindcss(),
		tanstackStart(),
		viteReact(),
	],
});
