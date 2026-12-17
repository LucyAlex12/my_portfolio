create table if not exists public.omalucy_submissions (
  id bigint generated always as identity primary key,
  visitor_name text null check (visitor_name is null or char_length(visitor_name) <= 80),
  question text not null check (char_length(question) between 1 and 300),
  contribution text not null check (char_length(contribution) between 1 and 1200),
  consent boolean not null default false check (consent = true),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz null
);

alter table public.omalucy_submissions enable row level security;
revoke all on table public.omalucy_submissions from anon, authenticated, service_role;
grant select, insert on table public.omalucy_submissions to service_role;
grant usage, select on sequence public.omalucy_submissions_id_seq to service_role;

comment on table public.omalucy_submissions is
  'Visitor suggestions for Omalucy. Every submission stays pending until Lucy reviews it in the Supabase dashboard.';

create or replace function public.omalucy_mark_reviewed()
returns trigger
language plpgsql
as $$
begin
  if new.status is distinct from old.status then
    if new.status = 'pending' then
      new.reviewed_at = null;
    else
      new.reviewed_at = now();
    end if;
  end if;
  return new;
end;
$$;

create trigger omalucy_submission_reviewed_at
before update of status on public.omalucy_submissions
for each row execute function public.omalucy_mark_reviewed();
