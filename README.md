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
  the form auto-saves to Netlify Forms with `status = Partial` and a unique
  `lead_id`. If they leave without submitting, their data is still captured.
  On submit, the same `lead_id` is sent again with `status = Complete`,
  so partial and complete entries for one visitor can be matched.
- A visible notice on the page tells visitors their info is auto-saved.

## Where the data goes
Netlify → Site → Forms → `preorder-leads`.
Filter by `status`: `Partial` = filled but not submitted, `Complete` = submitted.
Match duplicates by `lead_id`.

## Hosting
Static site — publish directory is the repo root (`.`), single `index.html`.
Deploy by connecting this repo in Netlify (Add new site → Import from Git),
or drag-and-drop. No build command.

## Notes / TODO from the source Google Form
- The Google Form lists **no prices, delivery charge or deadline** — so the
  page shows none. Add prices here when the owner provides them.
- The Mobile Wallet (bKash/Nagad) branch details of the Google Form could not
  be read; the page currently tells customers the team will contact them on
  their phone with wallet payment details. Replace with the real wallet
  number/instructions when provided.
- Bank details shown are exactly as in the Google Form (numbers masked there).
- Original Google Form (backup): https://forms.gle/9JpLzQBoSpLTt6vN7
