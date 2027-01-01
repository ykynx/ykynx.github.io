-- Apply once in Supabase SQL Editor when the database already has the older seed data.
-- This adds the supplied profiles that are missing and replaces the unchanged
-- owner-name placeholder with the supplied name.

insert into public.social_links (platform, label, url, visible, sort_order)
select v.platform, v.label, v.url, true, v.sort_order
from (values
  ('instagram', 'Instagram', 'https://www.instagram.com/7.yazzz/', 3),
  ('discord', 'Discord', 'https://discord.gg/9JwmfhtdpB', 4),
  ('tiktok', 'TikTok', 'https://www.tiktok.com/@7.yazzz', 5)
) as v(platform, label, url, sort_order)
where not exists (
  select 1
  from public.social_links existing
  where existing.url = v.url
);

update public.site_settings
set data = jsonb_set(data, '{ownerName}', to_jsonb('Yanis'::text), true),
    updated_at = now()
where id = 1
  and data->>'ownerName' = 'Your Name';
