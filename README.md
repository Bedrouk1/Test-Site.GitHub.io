<div align="center">

# BEDOX — Digital Studio

**Ideas into reality.**

Independent digital studio focused on web experiences, software, games, and AI.

[Open the website](https://bedrouk1.github.io/Test-Site.GitHub.io/) · [Projects](https://bedrouk1.github.io/Test-Site.GitHub.io/projects.html) · [Machine Learning Lab](https://bedrouk1.github.io/Test-Site.GitHub.io/ml-academy.html) · [Contact](https://bedrouk1.github.io/Test-Site.GitHub.io/contact.html)

</div>

---

## About

Bedox builds practical digital experiences with an emphasis on clear product thinking, careful interface design, and reliable implementation.

## Public sections

- **Home** — company introduction and selected work.
- **Services** — web design, software, game development, AI/ML, product design, and automation.
- **Projects** — ECHO: The Last Civilization, AURA Agent, and Macro Studio.
- **Machine Learning Lab** — bilingual, interactive learning path with lessons, examples, quizzes, and saved progress.
- **Insights** — notes and educational articles.
- **Contact** — opens a prefilled Telegram message for the visitor to review and send.

## Technology

- Static HTML, CSS, and JavaScript.
- GitHub Pages hosting; no build step is required for the public pages.
- Optional Supabase CMS for administrator-managed records and media.
- Responsive layouts, keyboard focus states, and reduced-motion support.

## Repository structure

```text
.
├── index.html
├── services.html
├── projects.html
├── insights.html
├── contact.html
├── ml-academy.html
├── admin.html
├── assets/
│   ├── css/
│   ├── js/
│   └── images/
├── academy.css
├── academy.js
├── sitemap.xml
├── robots.txt
├── scripts/
│   └── site_check.py
└── supabase/
    └── bedox-cms.sql
```

## Local preview

Open `index.html` in a modern browser. The public site does not require a package manager or compilation step.

## CMS setup

Read [BEDOX-CMS-SETUP.md](BEDOX-CMS-SETUP.md) before configuring Supabase. Never commit administrator credentials or a Supabase service-role key.

## Quality checks

The repository includes a static audit script:

```bash
python scripts/site_check.py
```

GitHub Actions also checks core-page metadata and links, sitemap references, CSS brace balance, and JavaScript syntax on pushes and pull requests.

---

**BEDOX Digital Studio · Designed with intention.**
