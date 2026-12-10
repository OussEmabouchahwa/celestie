// Tout ce que Nacer doit remplir est ici.

// Préfixe les liens internes quand le site vit dans un sous-dossier (GitHub Pages).
export const href = (path) => (import.meta.env?.BASE_URL ?? '/').replace(/\/$/, '') + path;

export const SITE_URL = 'https://celeste-professional.vercel.app'; // TODO: nom de domaine définitif

// Numéro WhatsApp au format international, chiffres seulement. Ex. : '21620123456'
export const WHATSAPP_NUMBER = '21653106229';

// URL qui reçoit les commandes en POST (Google Apps Script, Make, Formspree…). Voir README.
export const ORDER_ENDPOINT = ''; // TODO
// URL qui reçoit les inscriptions « Me prévenir » (peut être la même).
export const NOTIFY_ENDPOINT = ''; // TODO

export const CONTACT = { email: '', phone: '' }; // TODO

export const SOCIAL = {
  instagram: '', // TODO ex. 'https://www.instagram.com/…'
  tiktok: 'https://www.tiktok.com/@cleste.profession',
  facebook: '', // TODO
};

// null = « confirmé au moment de la commande »
export const DELIVERY = {
  feeTND: null, // TODO ex. 7
  delay: null, // TODO ex. '2 à 4 jours ouvrables'
};
