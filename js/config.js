// ================================================================
//  Reglages du site. C'est le seul fichier a modifier au quotidien.
// ================================================================
const CONFIG = {
  // Colle ici l'adresse de chaque page. Une icone sans adresse reste cachee.
  reseaux: {
    facebook: 'https://www.facebook.com/franclecoq',
    x: 'https://x.com/FrancLeCoq',
    instagram: 'https://www.instagram.com/franclecoq/',
    tiktok: 'https://www.tiktok.com/@franclecoq',
    threads: 'https://www.threads.com/@franclecoq',
    telegram: 'https://t.me/LeCoqFrancis',
  },

  bot: 'https://t.me/FrancisLeCoqBot',
  // Groupe prive 18+. Le lien direct ne s'ouvre que pour les membres : les autres passent par le bot,
  // qui demande l'age et donne une invitation personnelle.
  groupePrive: 'https://t.me/FrancisLeCoqBot?start=spicy',
  groupeMembre: 'https://t.me/c/3962771717/1',
  // Sous-categories du groupe prive, montrees apres les 18 ans. Telegram n'ouvre que celles d'un membre.
  // Une ligne par sujet, avec le lien copie dans Telegram. La liste reste cachee tant qu'elle est vide.
  //   { fr: 'Nom', en: 'Name', lien: 'https://t.me/c/3962771717/123' },
  sousCategories: [
  ],

  solana: {
    contrat: 'AacckLUizxHFpSGdcN9ppEfv2UCbdqZspEhHeR8Gpump',
    acheter: 'https://pump.fun/coin/AacckLUizxHFpSGdcN9ppEfv2UCbdqZspEhHeR8Gpump',
  },
  ton: {
    contrat: 'EQBMR3POM1sdShe7QoSVt6DDauoor4QOK4HsN7eBdoi5lrn6',
    acheter: 'https://t.me/blum/app?startapp=memepadjetton_FRANC_Frudn-ref_E0h3KDx1jH',
  },

  api: 'https://mubqtnqulpyehkgubhnh.supabase.co/functions/v1',
  // QR code : le telephone et le PC se parlent par ce canal. Cette cle est publique par nature, elle n'ouvre aucune donnee.
  direct: { adresse: 'wss://mubqtnqulpyehkgubhnh.supabase.co/realtime/v1/websocket', cle: 'sb_publishable_MbrOHPxXoldRT5aHzqBnqA_pqrdzVtl' },
  // Les jeux doivent rester sur la meme adresse que le site : c'est ce qui permet
  // au portefeuille connecte ici de les debloquer.
  jeux: 'https://franclecoq.github.io/',
  tonManifest: 'https://franclecoq.github.io/tonconnect-manifest.json',
}
