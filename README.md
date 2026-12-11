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

## 2. Receive orders in a Google Sheet (free)
1. Create a Google Sheet → **Extensions → Apps Script**, paste:

```js
function doPost(e) {
  const o = JSON.parse(e.postData.contents);
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sh.getLastRow() === 0) sh.appendRow(['Date','Réf','Produit','Taille','Qté','Total','Nom','Téléphone','Wilaya','Commune','Remarque','Source','Campagne','Statut']);
  sh.appendRow([o.date,o.ref,o.product,o.size,o.qty,o.total,o.name,"'"+o.phone,o.wilaya,o.commune,o.note,o.utm_source||'',o.utm_campaign||'','À confirmer']);
  return ContentService.createTextOutput('ok');
}
```
2. **Deploy → New deployment → Web app**, "Execute as: Me", "Who has access: Anyone".
3. Copy the web-app URL into `ORDER_ENDPOINT`.

The confirmation team then works from the sheet: call, then set **Statut** to
Confirmée / Annulée / Livrée. Without an endpoint the site runs in demo mode
(orders are only kept in the visitor's browser).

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

## 5. Put it online
It's a static site (HTML + images), so any host works: the current
matelas-printemps.com hosting (upload the folder by FTP / cPanel), Netlify, Vercel,
or Cloudflare Pages (drag-and-drop the folder). Add HTTPS, then add the domain in
Meta Events Manager (domain verification) before running ads.

## Still to do
- Real prices, warranty, delivery areas and delivery prices.
- WhatsApp business number (`WHATSAPP`).
- Product pages for pillows, bolsters and baby mattresses (photos needed).
- Meta Conversions API (server side). The `event_id` is already sent with each order.
