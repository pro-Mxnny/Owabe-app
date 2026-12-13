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
4. Apply every SQL file in `supabase/migrations` in timestamp order (001 through 006). With the Supabase CLI, link the project and run `supabase db push`.
5. In Supabase Auth, add both `http://localhost:3000/auth/callback` and your production `/auth/callback` URL to the redirect allow list.
6. Enable email confirmations for verified host registration, or disable them only if instant signup is preferred.
7. Run `npm run dev`.

## Environment variables

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_SITE_URL` (canonical production URL)

Never add a Supabase secret/service-role key to this repository. Application database access uses the user's session and RLS.

## Security design

- Only `/dashboard` requires a host session. The landing page, guest vote pages, projector pages and public results API remain accessible without login.
- Hosts can manage only polls they own.
- Guests can read public poll details and aggregate results without signing in.
- Vote rows are not publicly enumerable. A server-side request attaches the HttpOnly `voter_id` cookie as a scoped header; RLS allows that request to read only its own vote row for returning-voter detection.
- `poll_results` is an invoker-rights view that returns only option labels, positions and aggregate counts.
- `poll_vote_events` is a sanitised Realtime signal containing only the poll ID and timestamp. It avoids broadcasting browser voter identifiers.
- Poll + option creation runs atomically through an invoker-rights PostgreSQL function.
- PostgreSQL enforces one vote per browser per poll, valid poll-option pairing, option limits and closed-poll restrictions.

## Media previews

Options may include an optional HTTPS video preview URL. Only use clips you own, have permission to use, or that are properly licensed. The current implementation accepts hosted preview URLs; a managed upload workflow can be added later with a dedicated Supabase Storage bucket and policies.
