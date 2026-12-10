# Céleste Professional, online shop

Astro + Tailwind: static HTML plus one small script, so pages stay fast on phones without a React runtime.

```powershell
npm install
```
```powershell
npm run dev
```
```powershell
npm test
```
```powershell
npm run build
```

## Before going live

- [ ] `src/config.js`: WhatsApp number, order endpoint, contact, social links, delivery fee and delay, final domain (`SITE_URL`)
- [ ] `src/data/products.json`: prices; resolve every `todo`
- [ ] `src/data/faq.js`: confirm each answer marked TODO, and the launch dates
- [ ] `products.json` → `howTo`: confirm the 3-step routine (it is not written on the label)
- [ ] `src/pages/[legal].astro`: write the three legal pages
- [ ] Send one real test order by form and one by WhatsApp from a phone

Until the WhatsApp number or the endpoint is set, the buttons say so. The site never tells a customer an order was sent when it was not.

## Set a price

In `src/data/products.json`, replace `null` with a number in dinars:

```json
"price": 29.5
```

Add-to-cart turns on when a product has a price **and** `"available": true`. An available product without a price can still be ordered by WhatsApp or by form ("total to be confirmed").

## Put a product on sale

Set `"available": true`. Otherwise it shows "Bientôt disponible" with a "Me prévenir" signup.

## Add a product or a pack

1. Put the photo (square JPG) in `src/assets/products/` or `src/assets/packs/`.
2. Add an entry to `products` or `packs` in `src/data/products.json`:

```json
{ "id": "masque-boucles", "name": "Masque Boucles", "category": "cheveux", "volume": "250 ml",
  "price": null, "available": false, "tagline": "…", "benefits": ["…"],
  "image": "products/masque-boucles.jpg" }
```

A pack uses `"items": ["id-1", "id-2"]` and `"pitch"` instead of `category` and `tagline`. The product page, shop card, filters, sitemap and schema.org data are generated. Write only claims printed on the label.

The home page hero, routine and "Cheveux / Visage" blocks use named products and cut-out images; edit `src/pages/index.astro` to change them.

## WhatsApp number

`src/config.js`, international format, digits only:

```js
export const WHATSAPP_NUMBER = '216XXXXXXXX';
```

## Delivery and social links

Also in `src/config.js`: `DELIVERY.feeTND` (added to totals and WhatsApp messages), `DELIVERY.delay`, `SOCIAL`, `CONTACT`.

## Receive orders (`ORDER_ENDPOINT`)

The site sends a `POST` with a JSON body (sent as `text/plain`):

```json
{ "type": "order", "date": "ISO 8601", "customer": { "name": "", "phone": "", "governorate": "", "city": "", "address": "", "note": "" },
  "lines": [{ "id": "", "name": "", "qty": 1, "price": null }], "total": null, "deliveryFee": null, "message": "" }
```

"Me prévenir" sends `{ "type": "notify", "product", "contact", "date" }` to `NOTIFY_ENDPOINT` (can be the same URL).

Free option, Google Sheets: create a sheet, open Extensions → Apps Script, paste this, then Deploy → Web app, "Execute as: me", "Who has access: Anyone". Copy the URL into `src/config.js`.

```js
// The leading apostrophe stops a visitor's text from being run as a spreadsheet formula.
const safe = (v) => /^[=+\-@]/.test(String(v)) ? "'" + v : v;

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  const c = d.customer || {};
  const row = d.type === 'order'
    ? [d.date, 'order', c.name, c.phone, c.governorate, c.city, c.address, c.note, d.message]
    : [d.date, 'notify', d.product, d.contact];
  SpreadsheetApp.getActiveSpreadsheet().getSheets()[0].appendRow(row.map(safe));
  return ContentService.createTextOutput('ok');
}
```

This script has not been run against a real sheet: send a test order after deploying. The URL is public, so treat each row as unverified and confirm by phone.

## Deploy on GitHub Pages

Every push to `main` runs `.github/workflows/deploy.yml`, which tests, builds under `/celestie/`, pushes the result to the `gh-pages` branch and publishes it at https://oussemabouchahwa.github.io/celestie/. So editing a price in `products.json` on github.com updates the site in a few minutes. The repository must stay public on a free account.

## Deploy on Vercel

Import the repository, set **Root Directory** to `site` if the repository contains the parent folder, keep the Astro preset. Or from this folder:

```powershell
npx vercel
```

## Languages

Interface strings are in `src/i18n/fr.js` and CSS uses logical properties. Arabic still needs: moving the page copy in `src/pages/` and `src/data/` into per-language files, an `ar` route, and an Arabic typeface.

## Images

`src/assets/` holds copies of the brand photos. The supplied curl cream cut-out was almost fully transparent, so three files are derived from `lifestyle/creme-bouclante-visuel.png`: the bottle cut-out (`src-assets/make_bottle.py`), `still-life.png` and `ricin.png`. The curl cream card photo and its bottle in `hero-gamme.jpg` use that cut-out too. Replace them with high-resolution photos when you have them.
