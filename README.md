# Owambe Polls

Real-time audience polling for Nigerian parties, owambes, competitions and live events.

## Stack

- Next.js App Router + TypeScript
- Supabase Auth, PostgreSQL and Realtime
- Tailwind CSS
- Vercel deployment

## Local development

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and set the Supabase project URL and publishable key.
3. Apply the SQL migration in `supabase/migrations` to your Supabase project.
4. Run `npm run dev`.

Required environment variables:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
