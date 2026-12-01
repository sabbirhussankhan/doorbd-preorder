# DOOR BD Skincare — Pre-Order Landing Page

Pre-order landing page for **DOOR BD Skincare and Cosmetics**
(Facebook: https://www.facebook.com/doorbdskincare)

## What it does
- Shows the two pre-order products from the Google Form:
  Rouran Anti Hair Loss Shampoo, Natural Seven Shampoo Bar Soap (+ "Other" free text)
- Has its **own form on the page** (Full Name, Phone, Product, Email, Shipping
  Address, Payment Method: Mobile Wallet (bKash/Nagad) / Bank Transfer,
  bank-receipt upload for Bank Transfer)
- **Partial lead capture:** as soon as a visitor starts typing (name/phone),
  the form auto-saves with `status = Partial` and a unique `lead_id`.
  If they leave without submitting, their data is still captured.
  On submit, the same `lead_id` is sent again with `status = Complete`,
  so partial and complete entries for one visitor can be matched.
- A visible notice on the page tells visitors their info is auto-saved.

## Where the data goes
A Google Apps Script Web App (`apps-script.gs`) attached to the Google Sheet
**"DoorBD Pre-Order Leads"** — every save becomes one row in the `Leads` tab.
Filter by `Status`: `Partial` = filled but not submitted, `Complete` = submitted.
Match duplicates by `Lead ID`. Bank receipts are saved to the Drive folder
"DoorBD Receipts" and linked in the row.

## Hosting
Static site — publish directory is the repo root (`.`), single `index.html`.
Hosted free on **Vercel** (import this repo, no build command).
Note: the site was first set up on Netlify (project `doorbd-preorder`), but
that team's credits ran out and production deploys were paused, so hosting
moved to Vercel and the form backend moved from Netlify Forms to the
Google Sheet above. If Netlify is used again later, the form backend does
not depend on the host — it always posts to the Apps Script endpoint.

## Notes / TODO from the source Google Form
- The Google Form lists **no prices, delivery charge or deadline** — so the
  page shows none. Add prices here when the owner provides them.
- Mobile Wallet branch (read from the Google Form on 2026-12-01): customers
  "Send Money" to **01712516713** [Personal] — one number for
  bKash / Nagad / Upay / Rocket — then enter the **Last Number** (required;
  the sender number's last digits, stored in the Sheet's "Last Number"
  column) and may optionally upload a transaction screenshot.
- Bank details shown are exactly as in the Google Form (numbers masked there).
- Original Google Form (backup): https://forms.gle/9JpLzQBoSpLTt6vN7
