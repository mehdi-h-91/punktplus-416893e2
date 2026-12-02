import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";

/** Scheduled job: rewrite new feed stories and give them AI photos. Only the platform scheduler may call it. */
export const Route = createFileRoute("/api/public/editorial")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const denied = await authenticateCronRequest(request);
        if (denied) return denied;
        const { runEditorialBatch } = await import("@/lib/news/pipeline.server");
        const job = runEditorialBatch().then(
          (r) => console.log("Editorial batch", JSON.stringify(r)),
          (e) => console.error("Editorial batch failed", e),
        );
        // The scheduler hangs up after a few seconds; keep the batch running after we answer.
        try {
          const mod = (await import(/* @vite-ignore */ ["cloudflare", "workers"].join(":"))) as { waitUntil?: (p: Promise<unknown>) => void };
          if (mod.waitUntil) {
            mod.waitUntil(job);
            return Response.json({ ok: true, started: true }, { status: 202 });
          }
        } catch {
          // not on the edge runtime (local dev): run inline
        }
        try {
          await job;
          return Response.json({ ok: true });
        } catch (error) {
          console.error("Editorial batch failed", error);
          return Response.json({ ok: false }, { status: 500 });
        }
      },
    },
  },
});
