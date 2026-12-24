# Bedox CMS setup

1. Create or select a Supabase project.
2. Run `supabase/bedox-cms.sql` in the Supabase SQL Editor.
3. In Authentication, create the private admin user. Set the requested passphrase as that user's password privately; never put it in repository files.
4. In the user's **app_metadata**, set `role: admin` (do this from the Supabase dashboard or a trusted server using the service role key; never from browser code).
5. Copy the project URL and anon/public key into `assets/js/bedox-config.js`. Never use the service_role key in the browser.
6. Open `admin.html` (or press Ctrl+Shift+B from the site) and sign in with the admin user's email and password.

The CMS manages projects, articles, services, messages and media. The storefront and product catalogue have been removed. The public website remains static until the public pages are connected to these tables; the admin panel itself is ready to manage the records after setup. Contact form persistence and live storefront checkout are separate integrations and are not enabled yet.
