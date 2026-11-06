import { defineConfig } from "vite-plus";

// Tests borrow the root vite.config.ts; this file configures cached `vp run` tasks.
export default defineConfig({
  run: {
    tasks: {
      test: {
        command: "vp test run --config ../../vite.config.ts --dir .",
        cache: {
          // Vitest reads and rewrites these caches while running otherwise unchanged tests.
          input: [{ auto: true }, "!**/node_modules/.vite/**", "!**/node_modules/.vitest-cache/**"],
          output: [],
          untrackedEnv: ["GITHUB_ACTIONS", "GITHUB_STEP_SUMMARY"],
        },
      },
    },
  },
  pack: {
    entry: ["scripts/personal-background.ts"],
    outDir: "dist-personal",
    platform: "node",
    format: "esm",
    target: "node24",
    clean: true,
    deps: { alwaysBundle: () => true, onlyBundle: false },
  },
});
