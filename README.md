# Owambe Polls

A real-time audience polling platform for Nigerian parties, owambes, competitions and live events.

## Stack

- Next.js App Router + TypeScript
- Supabase Auth, PostgreSQL, Row Level Security and Realtime
- Tailwind CSS v4
- Vercel

## Local development

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local`.
3. Add the Supabase project URL and publishable key.
4. Apply `supabase/migrations/202612130001_initial_schema.sql` to the dedicated Supabase project.
5. Disable email confirmations in Supabase Auth if instant host registration is required.
6. Add localhost and production `/auth/callback` URLs to the Supabase redirect allow list.
7. Run `npm run dev`.

## Environment variables

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_SITE_URL` (recommended canonical production URL)

Never add a Supabase secret/service-role key to this repository. Application database access uses the user's session and RLS.

## Security design

- Hosts can manage only polls they own.
- Guests can read public poll details and aggregate results without signing in.
- Vote records are write-only to browser clients; voter IDs are never included in public queries.
- `poll_results` returns only option labels, positions and aggregate counts.
- `poll_vote_events` is a sanitised Realtime signal containing only the poll ID and timestamp. It avoids broadcasting rows containing browser voter IDs.
- Poll + option creation runs atomically through an invoker-rights PostgreSQL function.
- PostgreSQL enforces one vote per browser per poll, valid poll-option pairing and closed-poll restrictions.

## Media previews

Options may include an optional HTTPS video preview URL. Only use clips you own, have permission to use, or that are properly licensed. The current implementation accepts hosted preview URLs; a managed upload workflow can be added later with a dedicated Supabase Storage bucket and policies.
