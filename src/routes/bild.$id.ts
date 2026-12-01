import { createFileRoute } from "@tanstack/react-router";

/** Serves an article's AI photo from private storage with long browser/CDN caching. */
export const Route = createFileRoute("/bild/$id")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        if (!/^[a-z0-9]{4,40}$/.test(params.id)) return new Response("Not found", { status: 404 });
        const { readImage } = await import("@/lib/news/pipeline.server");
        const blob = await readImage(params.id);
        if (!blob) return new Response("Not found", { status: 404 });
        return new Response(blob, {
          headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=604800, immutable" },
        });
      },
    },
  },
});
