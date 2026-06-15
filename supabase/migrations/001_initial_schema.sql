-- Profiles: extends auth.users with credits
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  credits integer not null default 3,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can read own profile"
  on public.profiles for select
  using (auth.uid() = id);
 
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Biology matura tasks
create table public.tasks (
  id serial primary key,
  title text not null,
  content text not null,
  answer_key text not null,
  max_points integer not null default 3,
  created_at timestamptz not null default now()
);

alter table public.tasks enable row level security;

create policy "Tasks are readable by authenticated users"
  on public.tasks for select
  to authenticated
  using (true);

-- Check history
create table public.checks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  task_id integer references public.tasks(id) on delete cascade not null,
  answer text not null,
  score integer,
  max_score integer,
  feedback text not null,
  created_at timestamptz not null default now()
);

alter table public.checks enable row level security;

create policy "Users can read own checks"
  on public.checks for select
  using (auth.uid() = user_id);

create policy "Users can insert own checks"
  on public.checks for insert
  with check (auth.uid() = user_id);

-- Atomic credit deduction
create or replace function public.use_credit(user_uuid uuid)
returns boolean
language plpgsql
security definer set search_path = public
as $$
declare
  current_credits integer;
begin
  select credits into current_credits
  from public.profiles
  where id = user_uuid
  for update;

  if current_credits is null or current_credits <= 0 then
    return false;
  end if;

  update public.profiles
  set credits = credits - 1
  where id = user_uuid;

  return true;
end;
$$;

-- Add credits after payment
create or replace function public.add_credits(user_uuid uuid, amount integer)
returns void
language plpgsql
security definer set search_path = public
as $$
begin
  update public.profiles
  set credits = credits + amount
  where id = user_uuid;
end;
$$;
