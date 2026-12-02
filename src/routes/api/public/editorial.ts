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
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: run } = await supabaseAdmin.from("editorial_runs").insert({}).select("id").single();
        const finish = (patch: { status: string; published?: number; rejected?: number; images?: number; error?: string | null }) =>
          run ? supabaseAdmin.from("editorial_runs").update({ ...patch, finished_at: new Date().toISOString() }).eq("id", run.id) : null;
        const job = runEditorialBatch().then(
          async (r) => {
            console.log("Editorial batch", JSON.stringify(r));
            await finish({ status: r.stopped ? "stopped" : "ok", published: r.published, rejected: r.rejected, images: r.images, error: r.stopped });
          },
          async (e) => {
            console.error("Editorial batch failed", e);
            await finish({ status: "failed", error: String(e instanceof Error ? e.message : e).slice(0, 500) });
          },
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
