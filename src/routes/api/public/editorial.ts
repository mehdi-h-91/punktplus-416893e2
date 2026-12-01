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
        try {
          return Response.json(await runEditorialBatch());
        } catch (error) {
          console.error("Editorial batch failed", error);
          return Response.json({ ok: false }, { status: 500 });
        }
      },
    },
  },
});
