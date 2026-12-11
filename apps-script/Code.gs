/**
 * Le Printemps – orders + order tracking backend (free, Google Sheets).
 * 1. Paste this file in Extensions > Apps Script of the "Le Printemps – Commandes" sheet.
 * 2. Run setup() once (accept the permissions).
 * 3. Deploy > New deployment > Web app: Execute as "Me", Access "Anyone". Copy the /exec URL
 *    into LP_CONFIG.ORDER_ENDPOINT in index.html.
 * To update a customer's tracking, change the "Statut" column (dropdown). Optional: carrier /
 * tracking number and a short message for the customer. "Mis à jour" fills itself.
 */
const SHEET = 'Commandes';
const STATUSES = ['Reçue', 'Confirmée', 'En préparation', 'Expédiée', 'Livrée', 'Annulée'];
const HEAD = ['Date', 'Réf', 'Produit', 'Taille', 'Qté', 'Prix unitaire (DA)', 'Total (DA)', 'Nom', 'Téléphone',
  'Wilaya', 'Commune', 'Remarque', 'Langue', 'Source', 'Campagne', 'Statut', 'Transporteur / N° suivi',
  'Message au client', 'Mis à jour'];
const COL = { ref: 2, phone: 9, status: 16, carrier: 17, message: 18, updated: 19 };

function sheet_() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(SHEET) || ss.insertSheet(SHEET);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEAD);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEAD.length).setFontWeight('bold').setBackground('#82BE44');
  }
  return sh;
}

function setup() {
  const sh = sheet_();
  const rule = SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).build();
  sh.getRange(2, COL.status, 2000, 1).setDataValidation(rule);
  sh.getRange(2, 1, 2000, 1).setNumberFormat('dd/mm/yyyy hh:mm');
  sh.getRange(2, COL.updated, 2000, 1).setNumberFormat('dd/mm/yyyy hh:mm');
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const o = JSON.parse(e.postData.contents);
    if (!o.ref || !/^LP-[A-Z0-9]{4,10}$/.test(o.ref)) return json_({ ok: false, error: 'bad_ref' });
    const sh = sheet_();
    const n = sh.getLastRow() - 1;
    if (n > 0 && sh.getRange(2, COL.ref, n, 1).getValues().flat().indexOf(o.ref) >= 0) return json_({ ok: true, dup: true });
    const clip = v => String(v == null ? '' : v).slice(0, 300);
    sh.appendRow([new Date(o.date || Date.now()), o.ref, clip(o.product), clip(o.size), Number(o.qty) || 1,
      Number(o.unit_price) || '', Number(o.total) || '', clip(o.name), "'" + clip(o.phone), clip(o.wilaya),
      clip(o.commune), clip(o.note), clip(o.lang), clip(o.utm_source), clip(o.utm_campaign), 'Reçue', '', '', new Date()]);
    return json_({ ok: true, ref: o.ref });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.action !== 'track') return json_({ ok: true, service: 'Le Printemps orders' });
  const ref = String(p.ref || '').trim().toUpperCase();
  const ph4 = String(p.phone || '').replace(/\D/g, '').slice(-4);
  if (!ref || ph4.length !== 4) return json_({ ok: false, error: 'not_found' });
  const sh = sheet_();
  const n = sh.getLastRow() - 1;
  if (n < 1) return json_({ ok: false, error: 'not_found' });
  const rows = sh.getRange(2, 1, n, HEAD.length).getValues();
  for (let i = rows.length - 1; i >= 0; i--) {
    const r = rows[i];
    if (String(r[1]).toUpperCase() === ref && String(r[8]).replace(/\D/g, '').slice(-4) === ph4) {
      // Only order details go back to the page: never the name, phone or address.
      return json_({ ok: true, ref: r[1], date: r[0], product: r[2], size: r[3], qty: r[4], total: r[6],
        wilaya: r[9], status: r[15] || 'Reçue', carrier: r[16], message: r[17], updated: r[18] });
    }
  }
  return json_({ ok: false, error: 'not_found' });
}

function onEdit(e) {
  const sh = e.range.getSheet();
  if (sh.getName() !== SHEET || e.range.getRow() < 2) return;
  const c = e.range.getColumn();
  if (c >= COL.status && c <= COL.message) sh.getRange(e.range.getRow(), COL.updated).setValue(new Date());
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
