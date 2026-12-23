# Bedox — Digital Studio

This branch contains the Bedox company rebrand of the website.

## Pages
- `index.html`: company homepage
- `services.html`: service catalogue
- `projects.html`: existing project portfolio (legacy content retained)
- `ml-academy.html`: retained Machine Learning learning section
- `store.html`: digital products storefront shell
- `contact.html`: project inquiry form shell
- `admin.html`: unlisted admin sign-in shell

## Important deployment notes
The public website is static on GitHub Pages. The store, contact delivery, and full CMS require a backend. The admin password must never be hard-coded into public JavaScript or HTML. Configure a Supabase Auth administrator account, tables, storage, and row-level security before enabling content management. The requested passphrase should be set only as the private password for that Auth account, not committed to this repository.

The contact form needs a real company email address configured in `contact.html`. The current form deliberately does not pretend to send messages until that is configured.

## Local preview
Open `index.html` in a browser. No build step is required.
