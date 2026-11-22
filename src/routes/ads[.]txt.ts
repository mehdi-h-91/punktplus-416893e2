import { createFileRoute } from "@tanstack/react-router";
import { ADSENSE_CLIENT, adsEnabled, adsTxtLine } from "@/lib/ads";

// Google checks https://<domain>/ads.txt before serving AdSense ads.
export const Route = createFileRoute("/ads.txt")({
  server: {
    handlers: {
      GET: () => {
        if (!adsEnabled) return new Response("Not found", { status: 404 });
        return new Response(`${adsTxtLine(ADSENSE_CLIENT)}\n`, {
          headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" },
        });
      },
    },
  },
});
