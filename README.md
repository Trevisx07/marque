# Marque

A free resume and Indian marriage biodata maker. Type on one side, see the
finished A4 pages on the other, download the PDF. No account needed.

![Marque home page](docs/home.png)

## Features

- 16 resume and 12 biodata templates, with a choice of colours, fonts and spacing
- Live A4 preview that breaks pages exactly where the PDF does
- PDFs with real, selectable text and clickable links
- Biodata labels in English, Hindi or Gujarati
- Drafts saved in the browser, with optional accounts to keep them online
- Works on phones

![Biodata builder](docs/builder.png)

## Built with

Next.js 15, React 19, TypeScript, Tailwind CSS 4, Zustand and Supabase.

## Getting started

```bash
npm install
cp .env.example .env.local   # Supabase keys are optional
npm run dev
```

Without Supabase keys the builders, templates and PDF export all work;
accounts are switched off.

```bash
npm run build && npm start   # production, port 3000
npm run lint
npm run verify               # browser tests, needs the server running
```

## Pages

| Path | What it is |
| --- | --- |
| `/` | Landing page. The name typed in the hero carries into the builder |
| `/templates`, `/templates/[id]` | Gallery with filters, one page per template |
| `/build/resume`, `/build/biodata` | The builders. `?template=` and `?name=` prefill them |
| `/build/*/print` | The document alone, opens the print dialog |
| `/documents` | Saved documents, needs an account |
| `/login`, `/reset-password` | Accounts |
| `/contact`, `/privacy`, `/terms` | Information |

## How it fits together

```
templates/
  resume/specs.ts      every resume template, as data
  resume/engine.tsx    draws any resume spec
  biodata/specs.ts     every biodata template, as data
  biodata/engine.tsx   draws any biodata spec
  biodata/frames.tsx   borders (temple, Patola, jaali, arch, ...)
components/
  builder/shared/      the one builder both documents use
  builder/*-config.ts  what differs between resume and biodata
  site/                landing page, gallery, navigation
lib/
  doc/                 drafts, page breaking, colours, fonts, spacing
  resume/ biodata/     data models, sample content, label translations
  cloud/               saving, sign-in and sign-out rules
  site.ts              contact email and site address
```

**Add a template:** add one entry to `specs.ts`. It then appears in the
gallery, the builder, its own page and the sitemap.

**Add a document type:** write a model, templates and form sections, then
one config file like `components/builder/resume-config.ts`.

**Change the contact email:** `CONTACT_EMAIL` in `lib/site.ts`.

**Page breaks:** `lib/doc/paginate.ts` measures the document and pushes any
piece that would be cut onto the next page. The preview and the PDF use the
same code, so they always match.

## Accounts (Supabase)

1. Create a project and put its keys in `.env.local`.
2. Run the files in `supabase/migrations` in order in the SQL editor.
3. Under Authentication, add the site address and `/auth/callback` as
   redirect URLs. For Google sign-in, add a Google OAuth client.

Row level security lets people read only their own rows, and caps free
accounts at 2 saved documents. Rules for drafts are in
`lib/cloud/session.ts`: work is never replaced without saving it or asking,
and one person's draft never reaches another person's account.

## Payments

Off. The site shows "Contact me", and the billing API answers 503 until
`PAYMENTS_ENABLED=true`. The Razorpay order and verification routes are kept
in `app/api/billing`. Before going live they need live keys, a webhook, and
a checkout button that calls `lib/billing/checkout.ts`.

## Tests

- `scripts/verify-builders.mjs`: typing, autosave, all templates, design
  options, page breaks, the exported PDF, phone layout.
- `scripts/verify-accounts.mjs`: saving, My documents, sign-out and account
  switching against a fake Supabase.
