// Logique de commande pure (testée dans tests/order.test.mjs).
export const MAX_QTY = 20;
export const clampQty = (n) => Math.min(MAX_QTY, Math.max(1, Math.trunc(Number(n)) || 1));

/** lines: [{name, qty, price|null}] — total null tant qu'un prix manque. */
export const total = (lines) =>
  lines.length && lines.every((l) => l.price != null) ? lines.reduce((s, l) => s + l.price * l.qty, 0) : null;

export const money = (n) => `${n.toFixed(3).replace(/\.000$/, '').replace('.', ',')} DT`;

export function orderMessage(lines, customer = {}, deliveryFee = null) {
  const t = total(lines);
  const out = ['Bonjour Céleste, je voudrais commander :'];
  for (const l of lines) out.push(`- ${l.qty} × ${l.name}${l.price != null ? ` (${money(l.price * l.qty)})` : ''}`);
  out.push(t == null ? 'Total : à confirmer' : `Total : ${money(t)}${deliveryFee != null ? ` + livraison ${money(deliveryFee)}` : ' (hors livraison)'}`);
  out.push('Paiement à la livraison.');
  const labels = { name: 'Nom', phone: 'Téléphone', governorate: 'Gouvernorat', city: 'Ville', address: 'Adresse', note: 'Note' };
  const info = Object.entries(labels).filter(([k]) => customer[k]?.trim()).map(([k, v]) => `${v} : ${customer[k].trim()}`);
  if (info.length) out.push('', ...info);
  return out.join('\n');
}

export const waLink = (number, text) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

export const validPhone = (s) => /^(\+?216)?[2-9]\d{7}$/.test(String(s).replace(/[\s.-]/g, ''));
export const validContact = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s).trim()) || validPhone(s) || /^\+\d{9,15}$/.test(String(s).replace(/[\s.-]/g, ''));

/** Garde seulement ce qui est encore commandable (prix + disponibilité peuvent changer entre deux visites). */
export function cleanCart(raw, catalog) {
  const out = {};
  for (const [id, qty] of Object.entries(raw && typeof raw === 'object' ? raw : {}))
    if (Object.hasOwn(catalog, id) && catalog[id].buyable) out[id] = clampQty(qty);
  return out;
}
