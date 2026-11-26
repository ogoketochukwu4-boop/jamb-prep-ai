-- Additive index for per-topic learning resources.
--
-- The table, its public-read policy, and a (topic_id) index already exist. The
-- topic screen only needs one more thing: a unique (topic_id, url) key so any
-- future curation/import is idempotent. This index also serves topic_id lookups
-- as a prefix, so no extra FK index is required.
--
-- No data is changed. Safe to run on a live database.

create unique index if not exists learning_resources_topic_url_key
  on public.learning_resources (topic_id, url);

-- Defense in depth: resources are curated by admins/seed scripts only. The
-- existing RLS policy allows SELECT but no write policy exists, so writes are
-- already denied. Revoking the grants as well means a future permissive policy
-- cannot silently open client-side writes.
revoke insert, update, delete, truncate, references, trigger
  on public.learning_resources from anon, authenticated;
