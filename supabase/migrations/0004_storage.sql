-- Storage buckets and policies
insert into storage.buckets (id, name, public)
values ('covers', 'covers', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('certificates', 'certificates', false)
on conflict (id) do nothing;

create policy "covers public read" on storage.objects
  for select using (bucket_id = 'covers');

create policy "covers staff insert" on storage.objects
  for insert with check (bucket_id = 'covers' and public.is_staff());

create policy "covers staff update" on storage.objects
  for update using (bucket_id = 'covers' and public.is_staff())
  with check (bucket_id = 'covers' and public.is_staff());

create policy "covers staff delete" on storage.objects
  for delete using (bucket_id = 'covers' and public.is_staff());

create policy "certificates own read" on storage.objects
  for select using (
    bucket_id = 'certificates'
    and ((storage.foldername(name))[1]) = auth.uid()::text
  );

create policy "certificates staff insert" on storage.objects
  for insert with check (bucket_id = 'certificates' and public.is_staff());

create policy "certificates staff update" on storage.objects
  for update using (bucket_id = 'certificates' and public.is_staff())
  with check (bucket_id = 'certificates' and public.is_staff());

create policy "certificates staff delete" on storage.objects
  for delete using (bucket_id = 'certificates' and public.is_staff());
