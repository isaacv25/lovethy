# Love Thy

Love Thy is a gamified social good MVP built with Next.js App Router, TypeScript, Tailwind CSS, and Supabase. Users can share acts of giving with photo/video posts, react only with positive emoji reactions, earn Blessing Points through a ledger, and mock-redeem gift card rewards.

## Features

- Supabase email/password auth with protected app routes
- Public profiles with username, display name, bio, avatar, BP total, and post count
- Photo/video good-deed posts with captions and categories
- Positive reactions only: Love, Blessed, Respect, Inspired
- No comments, DMs, follows, or public email display
- Blessing Points ledger with post, reaction, removal, and mock redemption reasons
- Mock rewards catalog and redemptions
- All-time, weekly, monthly, and yearly leaderboards
- Mobile-responsive UI with a simple CSS/text logo mark
- Demo mode when Supabase env vars are not configured

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Supabase Auth, Postgres, and Storage
- Vitest
- Vercel-ready deployment

## Local Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

Without Supabase env vars, the app runs against built-in demo data so the UI can be reviewed immediately.

## Supabase Setup

Create a Supabase project, then set:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

Apply the migration:

```bash
supabase db push
```

Or paste `supabase/migrations/001_initial_schema.sql` into the Supabase SQL editor.

The migration creates:

- `profiles`
- `posts`
- `reactions`
- `blessing_point_transactions`
- `mock_rewards`
- `mock_redemptions`
- `reports`
- RLS policies
- Storage buckets for `kindness-media` and `avatars`
- RPC functions for post creation, reaction toggling, and mock reward redemption

Optional seed:

```bash
supabase db reset
```

The seed file refreshes the mock reward catalog.

## Vercel Deployment

1. Push this repo to GitHub.
2. Import it into Vercel as a Next.js project.
3. Add the Supabase env vars in Vercel Project Settings.
4. Deploy.

The default build command is:

```bash
npm run build
```

## Testing

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

Tests cover Blessing Point ledger calculation, reaction toggling, self-reaction blocking, and mock reward redemption.

## Future Expo/React Native Plan

- Keep Supabase as the shared backend for Auth, Postgres, Storage, and RPC functions.
- Move domain logic from `src/lib` into a shared package such as `packages/core`.
- Reuse the BP ledger, reward, reaction, validation, and Supabase types across Next.js and Expo.
- Build mobile screens in Expo using the same route concepts: feed, create, profile, rewards, leaderboard, settings.
- Use Supabase Storage upload APIs from Expo for media and avatars.
- Keep web-specific UI components in the Next.js app and create native UI components with shared domain models.
