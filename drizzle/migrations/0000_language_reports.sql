CREATE TABLE public.language_reports (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 anime_id integer CHECK (anime_id > 0),
 anime_title text NOT NULL CHECK (char_length(anime_title) BETWEEN 1 AND 200),
 platform text NOT NULL CHECK (char_length(platform) BETWEEN 1 AND 80),
 french_format text NOT NULL CHECK (french_format IN ('vf','vostfr','both')),
 source_url text NOT NULL CHECK (char_length(source_url) BETWEEN 8 AND 1000 AND source_url ~ '^https://'),
 details text NOT NULL DEFAULT '' CHECK (char_length(details) <= 1000),
 status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','reviewed','rejected')),
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT (anime_id, anime_title, platform, french_format, source_url, details) ON public.language_reports TO anon, authenticated;
GRANT ALL ON public.language_reports TO service_role;
ALTER TABLE public.language_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Visitors submit pending reports" ON public.language_reports FOR INSERT TO anon, authenticated WITH CHECK (status = 'pending');