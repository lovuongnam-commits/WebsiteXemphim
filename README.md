# MovieParty

MovieParty is a production-ready watch party web app built with Next.js 15 App Router, React 19, TypeScript, TailwindCSS, Shadcn-style UI, Supabase, and Vercel.

## Features

- Supabase Auth with email/password, Google login, forgot password, and email verification
- Room system with public, private, password-protected rooms and invite links
- Realtime video synchronization using Supabase Realtime channels
- Chat, comments, replies, emojis, and online presence
- Host controls: change video, transfer host, lock room, mute chat, kick members
- Profile page, admin dashboard, and role-based frontend middleware routes
- Dark glassmorphism design with responsive layout and framer-motion transitions

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a `.env.local` file in the project root with:

```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
```

3. Deploy the schema to Supabase:

- Run `supabase db push` or execute `supabase/schema.sql` in the SQL editor.
- Apply RLS policies from `supabase/policies.sql`.

4. Run locally:

```bash
npm run dev
```

## Deploy to Vercel

1. Push your project to GitHub, GitLab, or Bitbucket.
2. Create a new Vercel project and import the repository.
3. Set the required environment variables in Vercel:

```text
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
```

4. Deploy the app.

> Use `npm run build` locally first to verify the app compiles before deploying.

## Pages

- `/`
- `/login`
- `/register`
- `/profile`
- `/create-room`
- `/room/[code]`
- `/admin`

## Supabase schema

See `supabase/schema.sql` and `supabase/policies.sql` for the complete database model.
