alter table public.gifts add column if not exists image_public_id text;

update public.gifts
set image_public_id = substring(image_url from '^https?://res\.cloudinary\.com/[^/]+/image/upload/v[0-9]+/(.+)\.[^./]+$')
where image_public_id is null
  and image_url ~ '^https?://res\.cloudinary\.com/[^/]+/image/upload/v[0-9]+/.+\.[^./]+$';
