import { initBotId } from "botid/client/core";

// Vercel's invisible bot check, on the two routes a spammer would use.
initBotId({
  protect: [
    { path: "/api/comments", method: "POST" },
    { path: "/api/comments/*", method: "POST" },
  ],
});
