import { bindings, defineConfig } from "cf/config";

// The Cloudflare side of the app: its name, runtime settings and what it's connected to
// (bindings). `bun run cf-types` regenerates the TypeScript types after a change here.
export default defineConfig({
	worker: {
		name: "jd-resume-gap-map",
		compatibilityDate: "2025-09-02",
		compatibilityFlags: ["nodejs_compat"],
		entrypoint: "@tanstack/react-start/server-entry",
		observability: { enabled: true },
		env: {
			// Workers AI: Cloudflare-hosted models. Runs remotely even in `bun run dev`.
			AI: bindings.ai(),
		},
	},
});
