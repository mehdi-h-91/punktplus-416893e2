<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules (Punkt news portal)

- News comes only from public RSS feeds listed in `src/lib/news/sources.ts`, fetched server-side in `feeds.server.ts` with an in-memory TTL cache — no database needed and the browser never calls outlets directly.
- Article photo order: outlet photo (RSS media or page og:image, unwrapping branded share wrappers) → Wikimedia Commons search on the article's own names/terms (`image-search.server.ts`) → topic image in `public/images/themen/` chosen by `classifyArticle`. Keeps every story illustrated with the closest match available.
- Section sorting and photo keywords live in `src/lib/news/classify.ts` and are covered by `classify.test.ts`; adding a section means updating `RessortSlug`, `ressorts.ts` and the classify maps together.
- Lists show title, short text and photo; the article page adds a capped excerpt of the outlet's own paragraphs (`articleParagraphs`, limit in `ARTICLE_TEXT_LIMIT`, covered by `article-text.test.ts`) and always links to the original, because full texts belong to the outlets.
- Ads: Google AdSense is configured only in `src/lib/ads.ts` (publisher ID + optional unit IDs); `AdSlot` renders units, the root head loads the script and `/ads.txt` is generated from the same ID, so ads switch on/off from one place and preview-only placeholders never reach the published site.
- Pages read only `editorial_articles` rows with status `ready` (rewritten text); photos come from the cached feed by id, AI photo only as fallback; the raw feed is input for `/api/public/editorial`, which runs the batch via `waitUntil` because the scheduler hangs up after seconds.
- Admins are rows in `user_roles` (checked via `has_role`); `/admin` shows `editorial_runs`, which the cron route writes per run.
