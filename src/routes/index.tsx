import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Punktplus.eu – Website entfernt" },
      { name: "description", content: "Die Inhalte dieser Website wurden entfernt." },
      { property: "og:title", content: "Punktplus.eu – Website entfernt" },
      { property: "og:description", content: "Die Inhalte dieser Website wurden entfernt." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: () => null,
});
