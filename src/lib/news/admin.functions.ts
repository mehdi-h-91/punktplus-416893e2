import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export interface EditorialStatus {
  isAdmin: boolean;
  runs: Array<{ id: string; started_at: string; finished_at: string | null; status: string; published: number; rejected: number; images: number; error: string | null }>;
  ready: number;
  failed: number;
  recentErrors: Array<{ id: string; title: string | null; error: string | null; updated_at: string }>;
}

/** Status of the scheduled news processing; only admins get data (RLS + role check). */
export const getEditorialStatus = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<EditorialStatus> => {
    const { supabase, userId } = context;
    const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
    if (!isAdmin) return { isAdmin: false, runs: [], ready: 0, failed: 0, recentErrors: [] };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [runs, ready, failed, errors] = await Promise.all([
      supabase.from("editorial_runs").select("*").order("started_at", { ascending: false }).limit(20),
      supabaseAdmin.from("editorial_articles").select("id", { count: "exact", head: true }).eq("status", "ready"),
      supabaseAdmin.from("editorial_articles").select("id", { count: "exact", head: true }).eq("status", "failed"),
      supabaseAdmin.from("editorial_articles").select("id, title, error, updated_at").eq("status", "failed").order("updated_at", { ascending: false }).limit(10),
    ]);
    return { isAdmin: true, runs: runs.data ?? [], ready: ready.count ?? 0, failed: failed.count ?? 0, recentErrors: errors.data ?? [] };
  });
