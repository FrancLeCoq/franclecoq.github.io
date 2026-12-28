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
  // Groupe prive 18+ : le bot demande l'age avant de laisser entrer.
  groupePrive: 'https://t.me/FrancisLeCoqBot?start=spicy',

  solana: {
    contrat: 'AacckLUizxHFpSGdcN9ppEfv2UCbdqZspEhHeR8Gpump',
    acheter: 'https://pump.fun/coin/AacckLUizxHFpSGdcN9ppEfv2UCbdqZspEhHeR8Gpump',
  },
  ton: {
    contrat: 'EQBMR3POM1sdShe7QoSVt6DDauoor4QOK4HsN7eBdoi5lrn6',
    acheter: 'https://t.me/blum/app?startapp=memepadjetton_FRANC_Frudn-ref_E0h3KDx1jH',
  },

  api: 'https://mubqtnqulpyehkgubhnh.supabase.co/functions/v1',
  // Les jeux doivent rester sur la meme adresse que le site : c'est ce qui permet
  // au portefeuille connecte ici de les debloquer.
  jeux: 'https://franclecoq.github.io/',
  tonManifest: 'https://franclecoq.github.io/tonconnect-manifest.json',
}
