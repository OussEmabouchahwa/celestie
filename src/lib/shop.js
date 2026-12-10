import t from '../i18n/fr.js';
import { href } from '../config.js';
import { clampQty, total, money, orderMessage, waLink, validPhone, validContact, cleanCart } from './order.js';

const shop = JSON.parse(document.getElementById('shop-data').textContent);
const KEY = 'celeste-cart';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Appareils modestes ou économie de données : composition fixe.
const lowEnd = calm || navigator.connection?.saveData || (navigator.deviceMemory ?? 8) <= 2;

const load = () => {
  try { return cleanCart(JSON.parse(localStorage.getItem(KEY)), shop.catalog); } catch { return {}; }
};
let cart = load();
const badge = () => {
  const n = Object.values(cart).reduce((a, b) => a + b, 0);
  $$('[data-count]').forEach((el) => (el.textContent = n));
};
const save = () => {
  try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch { /* stockage bloqué : panier gardé en mémoire */ }
  badge();
};
badge();

async function post(url, body) {
  // text/plain évite la requête CORS préliminaire (Google Apps Script ne la gère pas).
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(res.status);
}

// L'image du produit vole vers le compteur du panier.
function fly(from, src) {
  const target = $('[data-count]');
  if (calm || !target || !src) return;
  const a = from.getBoundingClientRect(), b = target.getBoundingClientRect();
  const dot = Object.assign(new Image(), { src, alt: '', className: 'fly' });
  Object.assign(dot.style, { left: `${a.x + a.width / 2 - 32}px`, top: `${a.y - 32}px`, width: '64px', height: '64px' });
  document.body.append(dot);
  const done = () => { dot.remove(); target.classList.remove('bump'); void target.offsetWidth; target.classList.add('bump'); };
  const dx = b.x + b.width / 2 - (a.x + a.width / 2), dy = b.y + b.height / 2 - a.y;
  dot.animate(
    [{ transform: 'none' }, { transform: `translate(${dx}px, ${dy}px) scale(0.3)`, opacity: 0.6 }],
    { duration: 600, easing: 'cubic-bezier(0.77, 0, 0.175, 1)' },
  ).finished.then(done, done);
}

/* Bloc d'achat */
$$('[data-buy]').forEach((box) => {
  const id = box.dataset.buy, p = shop.catalog[id];
  let qty = 1;
  const line = () => [{ name: p.name, qty, price: p.price }];
  const status = $('.status', box);
  const render = () => {
    $('output', box).textContent = qty;
    $('[data-preview]', box).textContent = orderMessage(line(), {}, shop.fee);
    $('[data-form-link]', box).href = href(`/commande/?produit=${id}&q=${qty}`);
  };
  $$('[data-step]', box).forEach((b) => b.addEventListener('click', () => { qty = clampQty(qty + Number(b.dataset.step)); render(); }));
  $('[data-wa-order]', box).addEventListener('click', () => {
    if (!shop.wa) return void (status.textContent = t.cart.noWa);
    window.open(waLink(shop.wa, orderMessage(line(), {}, shop.fee)), '_blank', 'noopener');
  });
  $('[data-add]', box).addEventListener('click', (e) => {
    if (!p.buyable) return;
    cart[id] = clampQty((cart[id] || 0) + qty);
    save();
    status.textContent = t.added;
    fly(e.currentTarget, p.img);
  });
});

/* Me prévenir */
$$('[data-notify]').forEach((form) => {
  const input = $('input', form), status = $('.status', form), wa = $('[data-notify-wa]', form), button = $('button', form);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const contact = input.value.trim();
    wa.hidden = true;
    const ok = validContact(contact);
    input.setAttribute('aria-invalid', String(!ok));
    if (!ok) { status.textContent = t.notify.invalid; input.focus(); return; }
    if (shop.notifyUrl) {
      button.disabled = true;
      try {
        await post(shop.notifyUrl, { type: 'notify', product: form.dataset.notify, contact, date: new Date().toISOString() });
        status.textContent = t.notify.ok;
        form.reset();
      } catch { status.textContent = t.notify.error; }
      button.disabled = false;
    } else if (shop.wa) {
      status.textContent = t.notify.viaWa;
      wa.href = waLink(shop.wa, `Bonjour Céleste, prévenez-moi quand « ${form.dataset.name} » est disponible. Mon contact : ${contact}`);
      wa.hidden = false;
    } else status.textContent = t.notify.closed;
  });
});

/* Galerie produit */
const gallery = $('[data-gallery]');
gallery?.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const main = $('.pdp-main', gallery);
  main.removeAttribute('srcset');
  main.src = b.dataset.big;
  main.alt = b.dataset.alt;
  if (!calm) main.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
  $$('button', gallery).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
});

/* Filtres de la boutique */
const filters = $('[data-filters]');
if (filters) {
  const apply = (cat) => {
    if (!$$('button', filters).some((b) => b.dataset.filter === cat)) cat = 'tout';
    $$('button', filters).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === cat)));
    // « Cheveux » et « Visage » montrent aussi leurs packs.
    $$('li[data-category]').forEach((li) => (li.hidden = cat !== 'tout' && li.dataset.category !== cat && li.dataset.line !== cat));
    return cat;
  };
  filters.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const cat = apply(b.dataset.filter);
    history.replaceState(null, '', cat === 'tout' ? location.pathname : `?cat=${cat}`);
  });
  apply(new URLSearchParams(location.search).get('cat') || 'tout');
}

/* Commande */
const checkout = $('[data-checkout]');
if (checkout) {
  const params = new URLSearchParams(location.search);
  const wanted = params.get('produit');
  // Commande directe (« par formulaire ») : possible même sans prix, sans toucher au panier.
  const direct = wanted && Object.hasOwn(shop.catalog, wanted) && shop.catalog[wanted].available
    ? { [wanted]: clampQty(params.get('q')) } : null;
  const items = () => direct ?? cart;
  const lines = () => Object.entries(items()).map(([id, qty]) => ({ id, qty, name: shop.catalog[id].name, price: shop.catalog[id].price }));
  const list = $('[data-lines]'), form = $('form', checkout), status = $('.status', checkout), wa = $('[data-wa-send]', checkout);
  const submit = $('button[type="submit"]', form);
  const customer = () => Object.fromEntries(new FormData(form));

  const render = () => {
    const ls = lines();
    $('[data-empty]').hidden = ls.length > 0;
    checkout.hidden = ls.length === 0;
    list.replaceChildren(...ls.map((l) => {
      const row = $('template[data-row]').content.firstElementChild.cloneNode(true);
      row.dataset.id = l.id;
      $('img', row).src = shop.catalog[l.id].img;
      $('[data-name]', row).textContent = l.name;
      $('[data-unit]', row).textContent = l.price != null ? money(l.price * l.qty) : t.priceSoon;
      $('output', row).textContent = l.qty;
      const change = (qty) => {
        if (qty) items()[l.id] = qty;
        else delete items()[l.id];
        if (!direct) save();
        render();
      };
      $$('[data-step]', row).forEach((b) => b.addEventListener('click', () => {
        change(clampQty(l.qty + Number(b.dataset.step)));
        $(`[data-id="${CSS.escape(l.id)}"] [data-step="${b.dataset.step}"]`, list)?.focus();
      }));
      $('[data-remove]', row).addEventListener('click', () => change(0));
      return row;
    }));
    const sum = total(ls);
    $('[data-total]').textContent = sum == null ? t.cart.totalTbc : money(sum + (shop.fee ?? 0));
    $('[data-fee]').textContent = shop.fee != null ? money(shop.fee) : t.cart.feeTbc;
  };

  const rules = {
    name: [(v) => v.trim().length > 1, t.cart.errName],
    phone: [validPhone, t.cart.errPhone],
    governorate: [(v) => v !== '', t.cart.errGov],
    city: [(v) => v.trim().length > 1, t.cart.errCity],
    address: [(v) => v.trim().length > 3, t.cart.errAddress],
  };
  const check = (name) => {
    const field = form.elements[name], [test, msg] = rules[name], ok = test(field.value);
    field.setAttribute('aria-invalid', String(!ok));
    $(`#err-${name}`).textContent = ok ? '' : msg;
    return ok;
  };
  form.addEventListener('focusout', (e) => rules[e.target.name] && e.target.value && check(e.target.name));
  const valid = () => {
    const bad = Object.keys(rules).filter((n) => !check(n));
    if (bad.length) form.elements[bad[0]].focus();
    return !bad.length && lines().length > 0;
  };
  const message = () => orderMessage(lines(), customer(), shop.fee);

  wa.addEventListener('click', () => {
    if (!valid()) return;
    if (!shop.wa) return void (status.textContent = t.cart.noWa);
    window.open(waLink(shop.wa, message()), '_blank', 'noopener');
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!valid()) return;
    // Sans endpoint on ne prétend jamais que la commande est partie.
    if (!shop.orderUrl) return void (status.textContent = shop.wa ? t.cart.useWa : t.cart.closed);
    submit.disabled = true;
    submit.textContent = t.cart.sending;
    try {
      const ls = lines();
      await post(shop.orderUrl, { type: 'order', date: new Date().toISOString(), customer: customer(), lines: ls, total: total(ls), deliveryFee: shop.fee, message: message() });
      status.textContent = t.cart.sent;
      // Le panier n'est vidé qu'après confirmation du serveur.
      if (!direct) { cart = {}; save(); }
    } catch {
      status.textContent = t.cart.failed;
      submit.disabled = false;
    }
    submit.textContent = t.cart.submit;
  });
  render();
}

/* Entrées au défilement */
const io = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { rootMargin: '0px 0px -8% 0px' });
$$('[data-reveal]').forEach((el) => io.observe(el));

/* Profondeur du héros */
const stage = $('.stage');
if (stage && lowEnd) stage.classList.add('static');
else if (stage) {
  let mx = 0, my = 0, frame = 0;
  const paint = () => {
    frame = 0;
    $$('.layer', stage).forEach((l) => { l.style.setProperty('--mx', mx); l.style.setProperty('--my', my); l.style.setProperty('--sy', Math.min(scrollY, 600) / 100); });
  };
  const queue = () => (frame ||= requestAnimationFrame(paint));
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || scrollY > innerHeight) return;
    mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; queue();
  }, { passive: true });
  addEventListener('scroll', queue, { passive: true });
}

/* Inclinaison des cartes (souris seulement) */
if (!calm && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  $$('[data-tilt]').forEach((card) => {
    const fig = $('figure', card);
    card.addEventListener('pointermove', (e) => {
      const r = fig.getBoundingClientRect();
      fig.style.setProperty('--ry', `${((e.clientX - r.x) / r.width - 0.5) * 6}deg`);
      fig.style.setProperty('--rx', `${((e.clientY - r.y) / r.height - 0.5) * -6}deg`);
    });
    card.addEventListener('pointerleave', () => { fig.style.removeProperty('--rx'); fig.style.removeProperty('--ry'); });
  });
}
