-- Idempotent Stripe webhook: prevent double credit grants
create table public.stripe_payments (
  id uuid primary key default gen_random_uuid(),
  session_id text unique not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  credits_added integer not null,
  amount_total integer,
  created_at timestamptz not null default now()
);

alter table public.stripe_payments enable row level security;

-- Only service role accesses this table (webhook)
create policy "No public access to stripe_payments"
  on public.stripe_payments for all
  using (false);
