-- PROJ-7 (2026-12-23): The highlight "Barrierefrei" is replaced by the section
-- "Angaben zur Barrierefreiheit". It is switched off (not deleted) and taken out of
-- shops and applications that had chosen it.
update public.highlights set is_active = false where slug = 'barrierefrei';
update public.shops set highlights = array_remove(highlights, 'barrierefrei') where 'barrierefrei' = any(highlights);
update public.seller_applications set highlights = array_remove(highlights, 'barrierefrei') where 'barrierefrei' = any(highlights);
