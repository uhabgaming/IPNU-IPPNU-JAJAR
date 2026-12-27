create table komentar(id bigint generated always as identity primary key,
 nama text not null check(char_length(nama) between 1 and 60),
 isi text not null check(char_length(isi) between 1 and 500),
 foto text, created_at timestamptz not null default now());
create table pesan(id bigint generated always as identity primary key,
 nama text not null check(char_length(nama)<=60), email text not null check(char_length(email)<=100),
 pesan text not null check(char_length(pesan)<=1000), created_at timestamptz not null default now());
alter table komentar enable row level security;
alter table pesan enable row level security;
create policy "baca komentar" on komentar for select to anon using (true);
create policy "kirim komentar" on komentar for insert to anon with check (true);
create policy "kirim pesan" on pesan for insert to anon with check (true);
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values('avatar','avatar',true,2097152,array['image/png','image/jpeg','image/webp']);
create policy "unggah avatar" on storage.objects for insert to anon with check (bucket_id='avatar');
