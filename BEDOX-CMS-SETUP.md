# Bedox CMS setup

1. Create or select a Supabase project.
2. Run `supabase/bedox-cms.sql` in the Supabase SQL Editor.
3. In Authentication, create the private administrator account. Set its password privately in Supabase; never store it in repository files.
4. In that user's **app_metadata**, set `role: admin` from the Supabase dashboard or a trusted server using the service-role key. Never set admin roles from browser code.
5. Copy the project URL and anon/public key into `assets/js/bedox-config.js`. Never put the service-role key in the browser.
6. Open `admin.html` directly and sign in with the administrator account.

The CMS manages projects, articles, services, contact messages and media. The public pages are static until they are explicitly connected to the CMS tables; saving a CMS record alone does not replace the hard-coded content on the public pages. The contact form currently opens a prefilled Telegram message for the visitor to review and send; it does not write to `bedox_messages`.

The SQL policies enforce administrator access in the database. The admin interface also checks the authenticated user's `app_metadata.role`, but this client-side check is not a replacement for Row Level Security.
