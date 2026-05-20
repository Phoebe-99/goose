# After Dark — MVP Setup Guide

Private card deck app for couples. Issue service and intimacy cards, redeem them together, track history. Real-time sync between both partners.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Mobile | React Native + Expo (SDK 51) |
| Router | Expo Router v3 (file-based) |
| Backend | Supabase (Postgres + Auth + Realtime) |
| Auth | Email OTP (passwordless) |
| State | Zustand |
| Animations | React Native Reanimated |

---

## Prerequisites

- Node.js 20+
- npm or yarn
- Expo CLI: `npm install -g expo`
- A Supabase project (free tier is fine): https://supabase.com

---

## 1. Clone and install

```bash
cd after-dark
npm install
```

---

## 2. Create your Supabase project

1. Go to https://supabase.com and create a new project.
2. Copy your **Project URL** and **Anon (public) key** from **Project Settings → API**.
3. Create a `.env` file in this directory:

```bash
cp .env.example .env
```

Then fill in `.env`:

```
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

---

## 3. Run the database migrations

Open the Supabase SQL editor (**Project → SQL Editor → New Query**) and paste the entire contents of:

```
supabase/migrations/001_initial.sql
```

Then click **Run**.

This creates:
- `profiles` table (auto-populated on signup)
- `couples` table with invite code
- `cards` table
- The **70/30 ratio enforcement trigger** (`check_card_ratio`)
- All **Row Level Security policies**
- **Realtime publication** for live sync

### Verify the trigger is active

```sql
SELECT trigger_name, event_manipulation, event_object_table
FROM information_schema.triggers
WHERE trigger_schema = 'public';
```

You should see `check_card_ratio` on the `cards` table.

---

## 4. Configure Supabase Auth

In your Supabase dashboard:

1. Go to **Authentication → Providers → Email**.
2. Enable **Email OTP** (it's on by default).
3. Set **OTP expiry** to your preference (default 3600 seconds is fine).
4. Optionally customize the email template under **Authentication → Email Templates**.

---

## 5. Run the app

```bash
# iOS Simulator
npm run ios

# Android Emulator
npm run android

# Expo Go (scan QR with your phone)
npm start
```

---

## Project Structure

```
after-dark/
├── app/                          Expo Router screens
│   ├── _layout.tsx               Root layout — auth listener + splash
│   ├── (auth)/
│   │   ├── _layout.tsx           Redirects authenticated users away
│   │   ├── login.tsx             Email entry screen
│   │   └── verify.tsx            OTP entry screen
│   ├── (app)/
│   │   ├── _layout.tsx           Tab navigator + data bootstrap
│   │   ├── index.tsx             Home — active card deck
│   │   ├── create.tsx            Issue a new card
│   │   ├── archive.tsx           Redeemed + archived history
│   │   └── profile.tsx           Account, partner info, stats
│   └── pair.tsx                  Couple creation / invite code join
│
├── components/
│   ├── ui/
│   │   ├── Text.tsx              Typed typography component
│   │   ├── Button.tsx            Primary / secondary / ghost / danger
│   │   ├── Input.tsx             Styled text input with label + error
│   │   └── Screen.tsx            Safe-area aware screen wrapper
│   ├── auth/
│   │   └── OTPInput.tsx          6-cell OTP code entry
│   └── cards/
│       ├── CardBadge.tsx         Category + status badges
│       ├── CardItem.tsx          Single card row with animation
│       ├── CardDeck.tsx          FlatList of cards + ratio bar
│       └── CardForm.tsx          Issue card form with ratio gate
│
├── hooks/
│   ├── useAuth.ts                OTP send/verify, session management
│   ├── useCouple.ts              Create couple, join by code, fetch
│   ├── useCards.ts               Fetch, create, redeem, archive
│   └── useRealtime.ts            Supabase channel subscriptions
│
├── store/
│   └── useStore.ts               Zustand global store
│
├── lib/
│   ├── supabase.ts               Supabase client (SecureStore backed)
│   └── types.ts                  TypeScript types
│
├── constants/
│   └── theme.ts                  Colors, spacing, typography, shadows
│
└── supabase/
    └── migrations/
        └── 001_initial.sql       Full DB schema + RLS + triggers
```

---

## User Flows

### First launch
1. **Login** → enter email → OTP sent
2. **Verify** → enter 6-digit code → authenticated
3. **Pair** → create couple (get invite code) OR enter partner's code
4. **Home** → empty deck → tap **+** to issue first card

### Issuing a card
1. Tap **Issue** tab
2. Choose **Service** or **Intimacy** (intimacy blocked if ratio would exceed 30%)
3. Enter title + optional description
4. Tap **Issue Card** → appears in both partners' decks in real time

### Redeeming a card
1. Partner taps a card in their deck (must be issued by the other partner)
2. **Redeem This Card** → confirmation dialog → card moves to Archive

### 70/30 enforcement
- The **database trigger** (`check_card_ratio`) runs BEFORE INSERT
- If the new intimacy card would push the ratio past 30%, the insert is rejected
- The error message surfaces in the app as a friendly hint
- The **CardForm** also pre-computes available slots client-side to gate the category selector

---

## Database Schema

### `profiles`
| Column | Type | Notes |
|---|---|---|
| id | uuid | FK → auth.users |
| email | text | from auth |
| display_name | text | nullable, user-set |
| couple_id | uuid | FK → couples, nullable |
| created_at | timestamptz | |

### `couples`
| Column | Type | Notes |
|---|---|---|
| id | uuid | |
| partner_a_id | uuid | FK → profiles (creator) |
| partner_b_id | uuid | FK → profiles (joiner), nullable |
| invite_code | text | 6-char, auto-generated, unique |
| is_active | boolean | true once both partners joined |
| created_at | timestamptz | |

### `cards`
| Column | Type | Notes |
|---|---|---|
| id | uuid | |
| couple_id | uuid | FK → couples |
| issued_by | uuid | FK → profiles |
| title | text | 1–80 chars |
| description | text | optional, max 400 chars |
| category | text | `service` or `intimacy` |
| status | text | `active`, `redeemed`, or `archived` |
| redeemed_by | uuid | FK → profiles, nullable |
| redeemed_at | timestamptz | nullable |
| archived_at | timestamptz | nullable |
| created_at | timestamptz | |

---

## Real-time Architecture

The `useRealtime` hook subscribes to a single Supabase channel per couple:

```
couple_room:{couple_id}
  ├── cards INSERT/UPDATE → upsert into Zustand store
  ├── profiles UPDATE (partner) → update partner display name
  └── couples UPDATE → detect when partner B joins
```

Both partners receive updates within ~100ms of each other.

---

## Phase 2 Preparation (Apple Wallet)

The **Profile** screen already contains a placeholder section labelled "Wallet (Coming Soon)".

To add Apple Wallet in Phase 2:
1. Add `expo-passkit` or use the Apple PassKit REST API to generate `.pkpass` files
2. Each card row gets a **"Add to Wallet"** button (gated by `Platform.OS === 'ios'`)
3. The pass payload maps `card.title`, `card.category`, and `card.description` to PassKit fields
4. No schema changes needed — all card data is already stored

---

## Environment Variables

| Variable | Description |
|---|---|
| `EXPO_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon/public key |

Never commit `.env`. The `.gitignore` already excludes it.

---

## TypeScript

```bash
npm run typecheck
```

---

## Common Issues

**OTP email not arriving** — Check your Supabase Auth settings and spam folder. In development, Supabase rate-limits to 3 emails/hour on the free tier; use the Supabase dashboard to inspect auth logs.

**`RATIO_VIOLATION` error** — The 70/30 trigger fired. Add more service cards first. The `CardForm` should prevent this client-side, but the DB is the authoritative gate.

**Realtime not updating** — Confirm the `supabase_realtime` publication includes all three tables (check the migration ran fully). In Supabase dashboard: **Database → Replication**.

**Partner not appearing** — Ensure partner B entered the exact invite code and the couple's `is_active` column is `TRUE`. Inspect the `couples` table in Supabase.
