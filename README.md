# Matura Biologia — sprawdzanie odpowiedzi z AI

Aplikacja webowa do sprawdzania odpowiedzi z matury z biologii według klucza CKE (Claude API).

## Stack

- **Next.js 15** (App Router, TypeScript)
- **Supabase** (Auth, PostgreSQL, RLS)
- **Stripe Checkout** (29 zł → 10 sprawdzeń)
- **Anthropic Claude API** (ocena odpowiedzi)
- **Vercel** (deploy)

## Zakres MVP — checklist

| Funkcja | Status |
|---------|--------|
| Logowanie email + hasło | ✅ |
| Magic link | ✅ |
| Reset hasła | ✅ |
| Lista zadań w bazie | ✅ (szablon 20 — uzupełnij arkuszem) |
| Formularz: zadanie → odpowiedź → wynik AI | ✅ |
| Claude API + prompt | ✅ |
| Historia sprawdzeń | ✅ |
| Szczegóły sprawdzenia (braki + sugestie) | ✅ |
| 3 darmowe sprawdzenia | ✅ |
| Blokada po wyczerpaniu kredytów | ✅ |
| Stripe Checkout 29 zł / 10 sprawdzeń | ✅ |
| Webhook Stripe (idempotentny) | ✅ |
| Polityka prywatności (RODO) | ✅ |
| Deploy Vercel + Supabase | 📋 instrukcja poniżej |

## Uruchomienie lokalne

### 1. Zależności

```bash
npm install
```

### 2. Supabase

1. Utwórz projekt na [supabase.com](https://supabase.com) (region EU).
2. W SQL Editor uruchom kolejno:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_stripe_payments.sql`
   - `supabase/seed.sql`
   - `supabase/seed_tasks_4_20.sql` (zadania 4–20 — uzupełnij treści z arkusza)
3. W Authentication → URL Configuration:
   - Site URL: `http://localhost:3000`
   - Redirect URLs: `http://localhost:3000/auth/callback`
4. Skopiuj URL i klucze do `.env.local`.

### 3. Anthropic (Claude)

1. Utwórz klucz API na [console.anthropic.com](https://console.anthropic.com).
2. Dodaj `ANTHROPIC_API_KEY` do `.env.local`.
3. Opcjonalnie: `CLAUDE_MODEL` (domyślnie `claude-sonnet-4-20250514`).

### 4. Stripe

1. Utwórz produkt w Stripe Dashboard: **29 PLN**, jednorazowa opłata.
2. Skopiuj Price ID do `STRIPE_PRICE_ID`.
3. Dodaj klucze testowe do `.env.local`.
4. Webhook lokalny (Stripe CLI):

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

### 5. Env

```bash
cp .env.example .env.local
```

### 6. Dev server

```bash
npm run dev
```

## Deploy (Vercel + Supabase)

1. Push repo na GitHub.
2. Połącz z [Vercel](https://vercel.com) — dodaj env vars z `.env.example`.
3. W Supabase Auth ustaw Site URL i Redirect URLs na domenę Vercel.
4. W Stripe dodaj webhook: `https://twoja-domena.vercel.app/api/stripe/webhook`
   - Event: `checkout.session.completed`

## Struktura

```
src/
  app/
    page.tsx                    # Landing
    login/ signup/              # Auth
    forgot-password/            # Reset hasła
    account/update-password/    # Nowe hasło
    polityka-prywatnosci/       # RODO
    dashboard/                  # Lista zadań + kredyty
    check/[id]/                 # Formularz sprawdzenia
    history/ history/[id]/      # Historia + szczegóły
    api/
      check/                    # POST — ocena Claude
      checkout/                 # POST — Stripe Checkout
      stripe/webhook/           # POST — webhook Stripe
  lib/
    claude.ts                   # Prompt + wywołanie API
    feedback.ts                 # Parsowanie wyniku
    stripe.ts
    supabase/
supabase/
  migrations/
  seed.sql
  seed_tasks_4_20.sql
```

## Logika kredytów

- Nowy user: **3 darmowe sprawdzenia**
- Po wyczerpaniu: blokada + Stripe Checkout
- Po płatności: **+10 kredytów** (webhook, bez podwójnego naliczania)
- Błąd AI: kredyt zwracany automatycznie

## Dodawanie zadań z arkusza

Edytuj `supabase/seed.sql` i `supabase/seed_tasks_4_20.sql`, lub wklej w Supabase Table Editor:

| kolumna | opis |
|---------|------|
| title | Tytuł zadania |
| content | Treść zadania |
| answer_key | Klucz CKE |
| max_points | Max punktów |

## Dopracowanie promptu

Edytuj `src/lib/claude.ts` — funkcja `evaluateAnswer`, pole `systemPrompt`.
