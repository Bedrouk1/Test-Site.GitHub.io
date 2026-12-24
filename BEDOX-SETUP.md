# Bedox — Digital Studio

This repository contains the Bedox company website.

## Public pages

- `index.html`: company homepage
- `services.html`: services
- `projects.html`: ECHO, AURA Agent and Macro Studio showcase
- `ml-academy.html`: Machine Learning Learning Lab
- `insights.html`: articles and notes
- `contact.html`: project inquiry form; it opens a prefilled Telegram message for the visitor to review and send
- `admin.html`: unlisted administrator sign-in page

## Deployment and backend

The public website is static and hosted with GitHub Pages. The contact form currently opens Telegram; it does not store messages in Supabase or send email automatically.

The admin panel requires a configured Supabase project. Run `supabase/bedox-cms.sql`, create a private admin Auth user, assign `app_metadata.role = admin` from the Supabase dashboard or a trusted server, and place only the project URL and anon/public key in `assets/js/bedox-config.js`. Never place a service-role key or administrator password in public files.

The admin panel manages CMS records and media in Supabase. The current public pages are primarily static; editing CMS records does not automatically replace their hard-coded sections until a page is explicitly connected to the public CMS loader. Configure and test that integration before relying on CMS records as the live source of website content.

## Local preview

Open `index.html` in a modern browser. No build step is required.
