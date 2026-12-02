import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { getEditorialStatus } from "@/lib/news/admin.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Verwaltung – Punktplus.eu" }, { name: "robots", content: "noindex" }] }),
  component: AdminPage,
});

const fmt = (s: string | null) => (s ? new Date(s).toLocaleString("de-AT") : "–");
const STATUS: Record<string, string> = { ok: "Erfolgreich", running: "Läuft", stopped: "Angehalten", failed: "Fehler" };

function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    return () => data.subscription.unsubscribe();
  }, []);
  if (!ready) return null;
  return <div className="mx-auto max-w-4xl px-4 pt-10">{session ? <Status /> : <Login />}</div>;
}

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const run = async (signUp: boolean) => {
    setMsg(null);
    const { error } = signUp
      ? await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/admin` } })
      : await supabase.auth.signInWithPassword({ email, password });
    setMsg(error ? error.message : signUp ? "Bitte E-Mail bestätigen." : null);
  };
  return (
    <form className="mx-auto max-w-sm space-y-4" onSubmit={(e) => { e.preventDefault(); void run(false); }}>
      <h1 className="headline text-4xl">Verwaltung</h1>
      <div><Label htmlFor="email">E-Mail</Label><Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
      <div><Label htmlFor="pw">Passwort</Label><Input id="pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} /></div>
      <div className="flex gap-2"><Button type="submit">Anmelden</Button><Button type="button" variant="outline" onClick={() => void run(true)}>Registrieren</Button></div>
      {msg && <p className="text-sm text-muted-foreground">{msg}</p>}
    </form>
  );
}

function Status() {
  const fetchStatus = useServerFn(getEditorialStatus);
  const { data, isLoading, error } = useQuery({ queryKey: ["editorial-status"], queryFn: () => fetchStatus(), refetchInterval: 60_000 });
  const logout = <Button variant="outline" size="sm" onClick={() => void supabase.auth.signOut()}>Abmelden</Button>;
  if (isLoading) return <p>Lädt…</p>;
  if (error) return <p className="text-destructive">Status konnte nicht geladen werden.</p>;
  if (!data?.isAdmin) return <div className="space-y-4"><p>Dieses Konto hat keine Administratorrechte.</p>{logout}</div>;
  const last = data.runs[0];
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between"><h1 className="headline text-4xl">Nachrichten-Verarbeitung</h1>{logout}</div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Box label="Letzter Lauf" value={last ? fmt(last.started_at) : "Noch kein Lauf"} sub={last ? STATUS[last.status] ?? last.status : "Zeitplan: alle 10 Minuten"} />
        <Box label="Veröffentlicht" value={String(data.ready)} sub="Artikel online" />
        <Box label="Abgelehnt" value={String(data.failed)} sub="nicht bestanden" />
      </div>
      <section>
        <h2 className="headline text-2xl">Letzte Läufe</h2>
        <table className="mt-3 w-full text-sm">
          <thead><tr className="text-left text-muted-foreground"><th>Start</th><th>Ende</th><th>Status</th><th>Neu</th><th>Abgel.</th><th>Fotos</th><th>Fehler</th></tr></thead>
          <tbody>{data.runs.map((r) => (
            <tr key={r.id} className="border-t border-border"><td>{fmt(r.started_at)}</td><td>{fmt(r.finished_at)}</td><td>{STATUS[r.status] ?? r.status}</td><td>{r.published}</td><td>{r.rejected}</td><td>{r.images}</td><td className="text-destructive">{r.error ?? ""}</td></tr>
          ))}</tbody>
        </table>
      </section>
      <section>
        <h2 className="headline text-2xl">Letzte abgelehnte Meldungen</h2>
        <ul className="mt-3 space-y-2 text-sm">{data.recentErrors.map((e) => (
          <li key={e.id} className="border-t border-border pt-2"><span className="font-semibold">{e.title || e.id}</span> – {e.error} <span className="text-muted-foreground">({fmt(e.updated_at)})</span></li>
        ))}</ul>
      </section>
    </div>
  );
}

function Box({ label, value, sub }: { label: string; value: string; sub: string }) {
  return <div className="border-l-4 border-primary bg-card p-4"><p className="kicker">{label}</p><p className="mt-1 text-xl font-semibold">{value}</p><p className="text-sm text-muted-foreground">{sub}</p></div>;
}
