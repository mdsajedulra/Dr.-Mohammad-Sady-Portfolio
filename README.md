# Dr. Mohammad Sady · Portfolio

A three-language (English / বাংলা / 中文) portfolio website for Dr. Mohammad Sady, Chinese language educator and
Principal of Yidai Yilu Chinese Institute, with an admin panel for editing everything on the site.

**Stack:** Next.js 16 (App Router, TypeScript), Tailwind CSS 4, MySQL (`mysql2`), self-hosted fonts.

## What's in it

- **Public site:** hero with portrait and highlights, about, education timeline, teaching and professional
  experience, publications (each book has its own page), translation works, interpreting and guiding,
  training, languages, awards, organizational roles, gallery and a contact form. English, Bangla
  and Chinese switch from the header; any Bangla or Chinese field left empty falls back to English.
  Buttons and labels in all three languages are edited under **Site text** in the admin panel, and
  Bangla or Chinese can be hidden, or made the default, under **Profile & settings → Languages**.
- **Admin panel** at `/admin`: profile and contact settings, section order / headings / visibility,
  every list on the site (add, edit, hide, reorder, delete), image uploads (stored in the database),
  and the contact-form inbox.
- **Bulk import / export** at `/admin/import`: upload a CSV (Excel, Google Sheets) or JSON file for books
  or any other list. Rows can update existing items (books match by ISBN), be added as new, or replace
  the whole list. Download an empty CSV template or export the current data from the same page.

Tables are created automatically on first start, and an empty database is filled with the content of the
CV (see `lib/seed.ts`). Private details from the CV (ID numbers, date of birth, home address, family,
references) are not included anywhere.

## Run locally

```bash
cp .env.example .env.local   # fill in DATABASE_URL and ADMIN_PASSWORD
npm install
npm run dev                  # http://localhost:3000, admin at /admin
```

## Deploy (Hostinger Node.js or any Node host)

1. Create a MySQL database and user.
2. Set environment variables in the hosting panel:
   - `DATABASE_URL=mysql://USER:PASSWORD@127.0.0.1:3306/DATABASE`
   - `ADMIN_PASSWORD` (at least 8 characters, set it yourself)
   - `NEXT_PUBLIC_SITE_URL=https://your-domain`
   - optional `AUTH_SECRET` (any long random string)
3. Build command `npm run build` (uses `next build --webpack`), start command `npm start`.
4. Connect the GitHub repository with auto-deploy so every push to `main` redeploys.

## Content model

All lists live in one `entries` table (`collection`, JSON `data`, `sort`, `visible`). Their fields are
defined in `lib/schema.ts`; adding a field there makes it appear in the admin form, the importer and
the export automatically. Site settings and section settings are JSON rows in the `settings` table.
