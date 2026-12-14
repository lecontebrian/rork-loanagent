# Supabase setup

Loan Agent keeps working with on-device storage when these values are empty. Add them only after you create a Supabase project.

1. Create a project at https://supabase.com.
2. In Project Settings → API, copy the project URL and the anon public key. Do not put the service role key in the app.
3. In `expo/.env.local`:

```
EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_KEY
```

4. Open the SQL editor and run `supabase/migrations/001_profiles.sql`. That creates `profiles` and a private `documents` bucket. Row-level security lets a signed-in person read and write only their own row and files.
5. In Authentication → Providers, keep Email enabled. For a personal project you can turn off “Confirm email” while you are testing, then turn it back on.
6. Restart Expo. Create Account then asks for a password, creates the user, and uploads the on-device workspace after each save. The next sign-in on another device loads that workspace.

The anon key is a public client key. The policies in the migration are what stop one account from reading another.

Also run `supabase/migrations/002_consent.sql` so consent events can sync.

Plaid and Stripe stay on the server. From the project directory:

```
supabase secrets set PLAID_CLIENT_ID=... PLAID_SECRET=... PLAID_ENV=sandbox STRIPE_SECRET_KEY=...
supabase functions deploy plaid-link-token
supabase functions deploy stripe-payment-intent
```

Then set `EXPO_PUBLIC_SUPABASE_FUNCTIONS_URL` to `https://YOUR_PROJECT.supabase.co/functions/v1`. The app asks those functions for a link token or a payment intent. It still needs the Plaid and Stripe mobile SDKs before a person can finish Link or confirm a card.
