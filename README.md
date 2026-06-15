# Matura Biologia — sprawdzanie odpowiedzi z AI

Aplikacja webowa do walidacji pomysłu: uczeń sprawdza swoje odpowiedzi z matury z biologii według klucza CKE z pomocą AI (Claude API).

---

## Cel projektu

Umożliwić uczniom szybką, spersonalizowaną informację zwrotną po wklejeniu odpowiedzi do zadania maturalnego — ile punktów zdobyli, co brakuje i co dopisać. Model freemium: kilka darmowych sprawdzeń, potem jednorazowy zakup pakietu.

---

## Co robi aplikacja

1. Uczeń **rejestruje się** lub **loguje się** (email + hasło lub magic link).
2. Na panelu widzi **listę zadań maturalnych** z biologii.
3. Wybiera zadanie, **wkleja swoją odpowiedź** i klika **Sprawdź**.
4. **Claude API** ocenia odpowiedź według klucza CKE i pokazuje:
   - punktację (np. 2/3),
   - krótkie podsumowanie oceny,
   - brakujące elementy,
   - sugestie — co dopisać.
5. Wynik trafia do **historii sprawdzeń** — uczeń może wrócić do poprzednich ocen.
6. Po **3 darmowych sprawdzeniach** aplikacja blokuje kolejne — uczeń może kupić **pakiet 10 sprawdzeń za 29 zł** (Stripe Checkout).

---
<img width="1469" height="837" alt="Screenshot 2026-06-15 at 11 28 43 AM" src="https://github.com/user-attachments/assets/bedefd48-92ef-4dbb-83cf-cd53c421e445" />


## Zakres funkcjonalny

### Autentykacja

| Funkcja | Opis |
|---------|------|
| Rejestracja | Email + hasło (min. 6 znaków) |
| Logowanie | Email + hasło |
| Magic link | Logowanie bez hasła — link na email |
| Reset hasła | Wysłanie linku resetującego + ustawienie nowego hasła |
| Wylogowanie | Z każdego miejsca w aplikacji |

<img width="1466" height="834" alt="Screenshot 2026-06-15 at 11 29 13 AM" src="https://github.com/user-attachments/assets/d2bbdac6-a527-46b8-9257-52aa384218e8" />


### Zadania i sprawdzanie

| Funkcja | Opis |
|---------|------|
| Baza zadań | 20 zadań maturalnych (treść, klucz CKE, max punktów) |
| Lista zadań | Panel ucznia z listą wszystkich zadań |
| Formularz | Wybór zadania → pole odpowiedzi (max 5000 znaków) → wynik AI |
| Ocena AI | Claude API — punktacja wg klucza CKE + feedback |
| Prompt | Konfigurowalny w kodzie |

<img width="1466" height="828" alt="Screenshot 2026-06-15 at 11 28 17 AM" src="https://github.com/user-attachments/assets/f3f57440-5a81-4d3f-8037-0d43aa0755df" />
<img width="1466" height="750" alt="Screenshot 2026-06-15 at 11 28 24 AM" src="https://github.com/user-attachments/assets/7c56b9ac-1216-483b-90ca-899b8ba2a3ae" />



<img width="1457" height="826" alt="Screenshot 2026-06-15 at 11 24 46 AM" src="https://github.com/user-attachments/assets/cbc8196a-8924-48e7-a289-4de1859affaa" />


### Historia

| Funkcja | Opis |
|---------|------|
| Lista sprawdzeń | Data, zadanie, punktacja, podgląd odpowiedzi |
| Szczegóły | Pełna odpowiedź, ocena, braki, sugestie dopisania |

<img width="1464" height="826" alt="Screenshot 2026-06-15 at 11 24 34 AM" src="https://github.com/user-attachments/assets/625563f9-efe4-466c-993e-961c17e2f505" />


### Monetyzacja (Stripe)

| Funkcja | Opis |
|---------|------|
| Darmowy start | 3 sprawdzenia po rejestracji |
| Blokada | Brak kredytów → przycisk zakupu |
| Płatność | Stripe Checkout — jednorazowo 29 zł |
| Pakiet | +10 sprawdzeń po udanej płatności |
| Webhook | Automatyczne naliczanie kredytów (idempotentne) |
| Zwrot kredytu | Przy błędzie AI sprawdzenie nie jest pobierane |

### Prawo i UX

| Funkcja | Opis |
|---------|------|
| Polityka prywatności | Strona RODO — dane, podmioty, prawa użytkownika |
| Landing | Strona startowa z opisem i CTA rejestracji |

<img width="1470" height="837" alt="Screenshot 2026-06-15 at 11 28 58 AM" src="https://github.com/user-attachments/assets/986715f0-d35e-4975-b8fb-128dbfcd6de2" />


### Wdrożenie i przekazanie

| Funkcja | Opis |
|---------|------|
| Hosting | Vercel (aplikacja) + Supabase EU (baza, auth) |
| Repozytorium | GitHub — pełny kod źródłowy |
| Dokumentacja | Instrukcja uruchomienia, deploy, dodawania zadań |

---

## Flow użytkownika

```
Landing → Rejestracja → Panel (lista zadań)
                              ↓
                    Wybór zadania → Wklejenie odpowiedzi
                              ↓
                    Claude ocenia → Wynik (pkt + feedback)
                              ↓
                    Historia sprawdzeń ←──────────────┘

Brak kredytów → Stripe Checkout (29 zł) → +10 sprawdzeń → Panel
```

---

## Model kredytów

- **Nowy uczeń:** 3 darmowe sprawdzenia (automatycznie przy rejestracji).
- **Sprawdzenie:** −1 kredyt (przed wywołaniem AI).
- **Błąd AI:** kredyt zwracany.
- **Po wyczerpaniu:** blokada + oferta pakietu 10 sprawdzeń / 29 zł.
- **Po płatności:** webhook Stripe → +10 kredytów (bez podwójnego naliczania).

---

## Stack techniczny

| Warstwa | Technologia |
|---------|-------------|
| Frontend + API | Next.js 15 (App Router, TypeScript, Tailwind) |
| Auth + baza | Supabase (PostgreSQL, RLS, region EU) |
| AI | Anthropic Claude API |
| Płatności | Stripe Checkout + webhook |
| Deploy | Vercel |

---

## Status implementacji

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

---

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
4. Skopiuj Project URL i klucze (anon + service_role) do `.env.local`.

### 3. Anthropic (Claude)

1. Utwórz klucz API na [console.anthropic.com](https://console.anthropic.com).
2. Dodaj `ANTHROPIC_API_KEY` do `.env.local`.
3. Opcjonalnie: `CLAUDE_MODEL` (domyślnie `claude-sonnet-4-20250514`).

### 4. Stripe

1. Utwórz produkt w Stripe Dashboard: **29 PLN**, jednorazowa opłata (min. 2 zł).
2. Opcjonalnie: Price ID do `STRIPE_PRICE_ID` — bez tego checkout używa 29 zł z kodu.
3. Dodaj klucze testowe do `.env.local`.
4. Webhook lokalny (Stripe CLI):

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

Skopiuj `whsec_...` do `STRIPE_WEBHOOK_SECRET` i zrestartuj dev server.

### 5. Env

```bash
cp .env.example .env.local
```

### 6. Dev server

```bash
npm run dev
```

Otwórz [http://localhost:3000](http://localhost:3000).

---

## Deploy (Vercel + Supabase)

1. Push repo na GitHub.
2. Połącz z [Vercel](https://vercel.com) — dodaj env vars z `.env.example`.
3. W Supabase Auth ustaw Site URL i Redirect URLs na domenę Vercel.
4. W Stripe Dashboard → Webhooks dodaj endpoint:
   - URL: `https://twoja-domena.vercel.app/api/stripe/webhook`
   - Event: `checkout.session.completed`
5. Skopiuj signing secret do `STRIPE_WEBHOOK_SECRET` na Vercel i redeploy.

---

## Struktura kodu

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

---

## Dodawanie zadań z arkusza

Edytuj `supabase/seed.sql` i `supabase/seed_tasks_4_20.sql`, lub wklej w Supabase Table Editor:

| kolumna | opis |
|---------|------|
| `title` | Tytuł zadania |
| `content` | Treść zadania |
| `answer_key` | Klucz CKE |
| `max_points` | Max punktów |

---

## Dopracowanie promptu

Edytuj `src/lib/claude.ts` — funkcja `evaluateAnswer`, pole `systemPrompt`.
