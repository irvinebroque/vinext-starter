import vinext from "vinext";
import { defineConfig } from "vite";
import { cloudflare } from "@cloudflare/vite-plugin";

export default defineConfig({
  plugins: [
    vinext(),
    cloudflare({
      viteEnvironment: { name: "rsc", childEnvironments: ["ssr"] },
      config: {
        name: "vinext-starter",
        compatibility_date: "2026-03-13",
        compatibility_flags: ["nodejs_compat"],
        main: "./worker/index.ts",
        assets: {
          not_found_handling: "none",
          binding: "ASSETS",
        },
        images: {
          binding: "IMAGES",
        },
        d1_databases: [
          {
            binding: "MY_D1_DB",
            database_name: "can-be-anything",
            database_id: "can-be-anything",
          },
        ],
      },
    }),
  ],
});
