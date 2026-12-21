import { initBotId } from "botid/client/core";

// The routes that cost money per request or send an email, and the one that
// counts a post's visitors. Their requests carry a proof that a real browser
// sent them, which each route checks before doing any work.
initBotId({
  protect: [
    { path: "/api/ask", method: "POST" },
    { path: "/api/contact", method: "POST" },
    { path: "/api/subscribe", method: "POST" },
    { path: "/api/visitors", method: "POST" },
  ],
});
