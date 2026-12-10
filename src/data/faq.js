import { DELIVERY } from '../config.js';

// TODO Nacer : relire chaque réponse. Les points à confirmer sont signalés en commentaire.
export default [
  ['Livrez-vous partout en Tunisie ?',
    // TODO : confirmer les zones, le transporteur, les frais et le délai (src/config.js → DELIVERY).
    `Oui, nous livrons partout en Tunisie. ${DELIVERY.delay ? `Délai habituel : ${DELIVERY.delay}.` : 'Le délai vous est confirmé au téléphone après la commande.'} ${DELIVERY.feeTND != null ? `Frais de livraison : ${DELIVERY.feeTND} DT.` : 'Les frais de livraison aussi.'}`],
  ['Comment se passe le paiement ?',
    'Vous payez à la livraison, quand vous recevez le colis. Aucun paiement en ligne, aucune carte à saisir.'],
  ['Pour quels types de boucles ?',
    // TODO : Nacer, préciser les types réellement visés (2A à 4C ?).
    'La Crème Bouclante sert à définir et maintenir les boucles. Si vous hésitez pour vos cheveux (ondulés, bouclés ou frisés), écrivez-nous avant de commander.'],
  ['Comment utiliser la crème bouclante ?',
    // TODO : Nacer, confirmer la dose et le geste.
    'Sur cheveux propres et humides, mèche par mèche, des longueurs aux pointes. Froissez les boucles puis laissez sécher sans toucher.'],
  ['Quand arrivent les autres produits ?',
    // TODO : confirmer le calendrier.
    'Le Pack Soin Visage arrive avant la fin décembre 2026. Le reste de la gamme suit en janvier et février 2027. Touchez « Me prévenir » sur la fiche du produit.'],
  ['Comment passer commande ?',
    'Sur WhatsApp avec le message déjà écrit, ou avec le formulaire du site. Dans les deux cas, nous confirmons avec vous avant d’envoyer.'],
];
