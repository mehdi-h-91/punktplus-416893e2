CREATE TABLE public.editorial_articles (
  id text PRIMARY KEY,
  status text NOT NULL CHECK (status IN ('ready', 'failed')),
  source_id text NOT NULL,
  source_name text NOT NULL,
  link text NOT NULL,
  published_at timestamptz NOT NULL,
  ressort text NOT NULL,
  title text NOT NULL DEFAULT '',
  teaser text NOT NULL DEFAULT '',
  paragraphs text[] NOT NULL DEFAULT '{}',
  image_path text,
  fallback_image text NOT NULL DEFAULT '',
  error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX editorial_articles_ready_published_idx ON public.editorial_articles (published_at DESC) WHERE status = 'ready';
CREATE INDEX editorial_articles_ressort_idx ON public.editorial_articles (ressort, published_at DESC) WHERE status = 'ready';
CREATE INDEX editorial_articles_missing_image_idx ON public.editorial_articles (published_at DESC) WHERE status = 'ready' AND image_path IS NULL;
GRANT SELECT ON public.editorial_articles TO anon, authenticated;
GRANT ALL ON public.editorial_articles TO service_role;
ALTER TABLE public.editorial_articles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read finished articles" ON public.editorial_articles
  FOR SELECT TO anon, authenticated USING (status = 'ready');