-- PocketMarket homepage banner enhancements.
-- Safe additive migration: preserves existing banner rows and existing columns.
alter table if exists public.banners
  add column if not exists video_url text,
  add column if not exists cta_label text not null default 'Explore collection';

comment on column public.banners.video_url is
  'Optional publicly accessible MP4/WebM URL for homepage banner video.';

comment on column public.banners.cta_label is
  'Text displayed on the homepage banner call-to-action button.';
