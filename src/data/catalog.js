import data from './products.json';
import { href } from '../config.js';

const files = import.meta.glob('../assets/{products,packs}/*.{jpg,png}', { eager: true, import: 'default' });
export const asset = (path) => {
  const f = files[`../assets/${path}`];
  if (!f) throw new Error(`Image introuvable : src/assets/${path}`);
  return f;
};

const byId = Object.fromEntries(data.products.map((p) => [p.id, p]));

const normalize = (p, kind) => ({
  ...p,
  kind,
  category: kind === 'pack' ? 'packs' : p.category,
  line: kind === 'pack' ? byId[p.items[0]].category : p.category,
  tagline: p.tagline ?? p.pitch ?? p.benefits?.join(', '),
  buyable: Boolean(p.available && p.price != null),
  url: href(`/produits/${p.id}/`),
});

export const products = data.products.map((p) => normalize(p, 'product'));
export const packs = data.packs.map((p) => normalize(p, 'pack'));
// Commandable d'abord, puis l'ordre du fichier.
export const all = [...products, ...packs].sort((a, b) => b.available - a.available);
export const find = (id) => all.find((p) => p.id === id);
export const GOVERNORATES = ['Ariana', 'Béja', 'Ben Arous', 'Bizerte', 'Gabès', 'Gafsa', 'Jendouba', 'Kairouan', 'Kasserine', 'Kébili', 'Le Kef', 'Mahdia', 'La Manouba', 'Médenine', 'Monastir', 'Nabeul', 'Sfax', 'Sidi Bouzid', 'Siliana', 'Sousse', 'Tataouine', 'Tozeur', 'Tunis', 'Zaghouan'];
