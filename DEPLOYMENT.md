# Deployment

```bash
npm install
npm run build
npm run preview -- --host 0.0.0.0
```

Publish the contents of `dist/` to a static hosting provider. Set the same `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in the host's build environment. Do not upload `.env` to source control.

For the Edge Function scaffold, deploy only after the server-side order flow has been completed and reviewed. Configure `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` as Supabase Function secrets (never in the browser). Add payment provider credentials and webhook verification before switching checkout on.
