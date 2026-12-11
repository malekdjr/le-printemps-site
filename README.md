# Le Printemps — Website (v1)

Open `index.html` in a browser to see the site. Everything an admin changes is in the
**`LP_CONFIG`** block at the top of `index.html`, and the products are in the
**`PRODUCTS`** list further down.

## 1. Turn on the ad pixels
In `LP_CONFIG`:

| Setting | Where to find it |
|---|---|
| `META_PIXEL_ID` | Meta Events Manager → Data sources → your Pixel → ID |
| `TIKTOK_PIXEL_ID` | TikTok Ads Manager → Assets → Events → Web events |
| `GA4_ID` | Google Analytics → Admin → Data streams → Measurement ID (`G-…`) |

Leave a value empty (`""`) to switch that pixel off.

**Events sent automatically** (same `event_id` on all three platforms, ready for
Meta Conversions API / TikTok Events API deduplication):

| User action | Meta | TikTok | GA4 |
|---|---|---|---|
| Page opens | PageView | page | page_view |
| Opens a product ("Détails") | ViewContent | ViewContent | view_item |
| Clicks "Commander" on a product | AddToCart | AddToCart | add_to_cart |
| Starts filling the form | InitiateCheckout | InitiateCheckout | begin_checkout |
| Sends the order | Purchase + Lead | PlaceAnOrder + SubmitForm | purchase + generate_lead |
| Clicks "Itinéraire" (map) | Contact | Contact | contact |

**Test mode:** open the site with `?debug=1` at the end of the address
(e.g. `https://matelas-printemps.com/?debug=1`). A small panel shows every event as it fires.

UTM parameters and `fbclid` / `ttclid` / `gclid` from ad links are saved and sent with
each order, so the media buyer can see which ad brought which order.

## 2. Orders and order tracking (free, Google Sheets)
Orders go to the Google Sheet **"Le Printemps – Commandes site"** (tab "Commandes"), through the script in `apps-script/Code.gs`, deployed as a web app. Its URL is in `LP_CONFIG.ORDER_ENDPOINT`.

**How tracking works**
- After ordering, the customer gets a reference (LP-XXXXXX). It is also saved on their phone under "Mes commandes".
- In the **"Suivi"** section, the customer enters the reference and the last 4 digits of their phone number. Only the order details come back (product, size, total, wilaya, status), never the name, phone or address.
- Direct link to an order: `…/?suivi=LP-XXXXXX&tel=1234`

**What the team does in the sheet**
- Change **Statut** (dropdown): Reçue → Confirmée → En préparation → Expédiée → Livrée (or Annulée). The customer sees it right away.
- Optional: **Transporteur / N° suivi** (e.g. "Yalidine – 123456") and **Message au client**.
- **Mis à jour** fills itself.

If you change the script: Deploy → Manage deployments → edit → New version (the URL stays the same).
Without an endpoint the site runs in test mode (orders only kept in the visitor's browser).

## 3. Prices
In `LP_CONFIG.PRICES`, per product and size, in DA, for example:
```js
"galaxie-plus": { "90x190": 0, "140x190": 0, "160x190": 0 },
```
Prices from the 26/09/2026 list are filled in for Galaxie Plus, Galaxie Confort, Géant and Chanez Plus (sizes 65x180 to 200x200). Contacte is still `null`, so it shows **"Prix sur demande"**; the order form still works.

The site shows **no phone number and no e-mail** on purpose: customers order through the form. Location: `MAP_URL` (Google Maps 36.7057957, 3.0642575).

## 4. Products & photos
- Photos are in `assets/img/`. Replace a file with the same name, or change the
  `imgs` list of a product.
- Texts are in French (`fr`) and Arabic (`ar`) in each product.
- Facts used come from the packaging and the product sheet. Please confirm: Galaxie Plus
  thickness (16–17 cm), Chanez Plus (D36, 20 cm), Contacte (19 cm), and the street
  address read from the product label.

## 5. Hosting
- Live: **https://malekdjr.github.io/le-printemps-site/** (GitHub Pages, free). Code: https://github.com/malekdjr/le-printemps-site
- To update: edit or upload files on GitHub (main branch); the site updates in about 1 minute.
- To use **matelas-printemps.com**: GitHub repo → Settings → Pages → Custom domain, then at the domain registrar add 4 A records to 185.199.108.153 / 109.153 / 110.153 / 111.153 (or a CNAME `www` → malekdjr.github.io). Tick "Enforce HTTPS".
- Vercel also works: vercel.com → Add New Project → import this GitHub repo → Deploy (vercel.json is included).

Still to do
- Contacte prices; warranty; delivery prices per wilaya.
- Product pages for pillows, bolsters and baby mattresses (photos needed).
- Meta Conversions API (server side). The `event_id` is already sent with each order.
