# CBHS Members Centre: proof of concept

Mobile-first progressive web app built from the Sitback Figma designs ("AI Day CBHS Members Centre", App sections only). CBHS Health brand only. **Dummy data only: nothing here is real member information.**

## Status

| Screen | State |
|---|---|
| Home (alert, welcome card, marketing carousel, extras usage, recent claims, latest articles) | Built |
| Home interactions (scroll header, search sheet, account menu, article sheet, dismissals) | Built |
| Sign in | Temporary stand-in, designed flow to come |
| Cover details, hospital and extras product details | Built |
| Extras usage (member select) and category details with recent claims | Built |
| Claims: make a claim (upload, review, lodge), claims history, claim summary | Built. Receipt reading is simulated with sample data |
| Inbox, Contact, payments, member details and remaining menu destinations | Placeholder pages |

Artwork: the logo, icons and CBHS sun are the Figma exports in `src/assets` (icon file names match `icon_key` in the sheet). Still to come: alert and declined icons (drawn stand-ins) and dedicated icons for physiotherapy, remedial massage and psychology (borrowing the closest icon). These five are flagged in the UI with a red dashed outline (`TODO` in `src/components/Icon.tsx`). Article photos live in `public/articles/` using the file names in the `articles` tab.

## Run it

```
npm install
npm run dev        # local development
npm run build      # production build in dist/
npm test           # rule tests
```

Demo sign-in: pick a demo member on the sign-in screen (details come from the `members` tab).

## Publish

Hosted on GitHub Pages from the `gh-pages` branch: https://cohan-ui.github.io/member_PoC/

`scripts/deploy.sh` builds the app and pushes `dist/` to `gh-pages`. It reads the sheet endpoint from `.env.production.local` (not committed). The endpoint URL is visible in the published code, so the sheet must only ever hold dummy data.

## Data

- `data/cbhs-dummy-data.xlsx` is the source workbook. One tab is one table; see its README tab.
- With `VITE_SHEET_API_URL` set, the app reads and writes the Google Sheet through the Apps Script in `apps-script/` (setup steps in `apps-script/README.md`).
- Without it, the app uses `src/data/seed.json` (regenerate with `npm run seed`) and keeps changes in the browser only.
- All data access is in `src/data/api.ts`; business rules are in `src/data/selectors.ts`.

### Home extras rule

The extras card shows 2 tiles while a marketing message is showing and 4 once messages are cleared. Categories are chosen automatically: most used first; within `extras_reset_reminder_days` of the benefit period end, half the slots go to untouched categories with the most credit left (waiting periods excluded). Set `demo_today` in the `settings` tab to preview any date.

## Structure

```
src/pages         Home, temporary Login, Placeholder
src/components    Sheets, tab bar, lists, temporary icons
src/data          Types per tab, API, selectors, seed
src/styles        Figma tokens and app styles
apps-script       Google Sheet endpoint
```
