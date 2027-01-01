update public.site_settings
set data = jsonb_set(data, '{siteTitle}', to_jsonb('Ace is cool'::text), true),
    updated_at = now()
where id = 1
  and data->>'siteTitle' = 'Personal Universe';
