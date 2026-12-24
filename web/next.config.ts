import type { NextConfig } from "next";
import { withBotId } from "botid/next/config";

const nextConfig: NextConfig = {
  turbopack: {
    // Pin the project root to this app (a stray lockfile in the home dir
    // otherwise confuses Turbopack's workspace-root inference).
    root: import.meta.dirname,
    // Tailwind v4 via the Turbopack loader (create-next-app default).
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withBotId(nextConfig);
