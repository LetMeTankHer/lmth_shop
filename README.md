# LMTH Shop

LMTH Shop is a React and Vite storefront backed by Supabase. It supports diamond package orders, manual payment proof uploads, order tracking, customer accounts, and an admin dashboard.

## Requirements

- Node.js and npm
- A Supabase project configured with the tables, policies, storage buckets, and SQL functions used by the app

The required database schema and migrations are not included in this repository. Configure the Supabase database separately before expecting checkout and admin operations to work.

## Local development

1. Install dependencies:

   ```sh
   npm install
   ```

2. Create `.env.local` in the project root:

   ```dotenv
   VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
   ```

   These values are used by the browser app. Do not put a Supabase service role key in a `VITE_` variable.

3. Start Vite:

   ```sh
   npm run dev
   ```

Vite prints the local URL, usually `http://localhost:5173`.

## Supabase Edge Functions

The functions are configured in `supabase/config.jsonc`. Deploy them with the Supabase CLI after linking the project and setting the required project secrets:

```sh
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase secrets set TRACKING_CODE_SECRET=YOUR_LONG_RANDOM_SECRET TRACK_ORDER_IP_SECRET=YOUR_LONG_RANDOM_SECRET
supabase functions deploy
```

`TRACKING_CODE_SECRET` protects guest order tracking codes. `TRACK_ORDER_IP_SECRET` is used to hash client IP addresses for rate limiting in tracking and related functions. Set both to independently generated random values and keep them out of source control. The rate limit functions and secure database RPCs called by the Edge Functions must also exist in the Supabase database.

## Available commands

```sh
npm run dev       # Start the local development server
npm run build     # Create a production build in dist/
npm run preview   # Preview the production build locally
npm run lint      # Run ESLint
```

## Main areas

- `src/pages` — storefront, checkout, account, and order pages
- `src/admin` — admin routes and dashboard pages
- `src/services` — browser-side Supabase queries
- `supabase/functions` — server-side order, payment proof, tracking, and admin operations
- `src/locales` — English and Burmese translations
