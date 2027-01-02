// ================================================================
//  Commun a toutes les pages : langue, en-tete, menu, pied de page.
//  Charge dans <head> ; monterPage() est appele en bas de chaque page.
// ================================================================
const ICONES = {
  facebook: 'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z',
  x: 'M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z',
  instagram: 'M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077',
  tiktok: 'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z',
  threads: 'M18.263 11.097c-.03-3.486-1.92-5.586-5.111-5.586-2.13 0-3.922.963-4.863 2.499l2.062 1.438c.535-.843 1.272-1.543 2.628-1.543 1.528 0 2.318.85 2.544 2.431a15 15 0 0 0-2.236-.173c-4.125 0-6.068 1.867-6.068 4.336s1.943 3.99 4.804 3.99c3.139 0 5.013-2.115 5.781-4.735.798.361 1.348 1.204 1.348 2.47 0 3.387-3.907 5.232-7.22 5.232-4.885 0-8.077-3.207-8.077-8.424 0-6.392 4.223-10.487 9.9-10.487 3.808 0 5.69 1.671 6.97 3.914l2.108-1.475C21.44 2.078 18.331 0 13.663 0 6.227 0 1.168 5.277 1.168 12.934c0 7 4.953 11.066 10.856 11.066 4.878 0 9.809-2.846 9.809-7.716 0-2.545-1.46-4.231-3.569-5.187m-6.33 4.855c-1.077 0-2.026-.512-2.026-1.453 0-1.483 1.822-1.934 3.606-1.934.678 0 1.34.045 1.927.173-.422 1.927-1.671 3.215-3.508 3.214Z',
  telegram: 'M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z',
}
const NOMS_RESEAUX = { facebook: 'Facebook', x: 'X', instagram: 'Instagram', tiktok: 'TikTok', threads: 'Threads', telegram: 'Telegram' }

const RUBRIQUES = {
  podcast: { e: '🎙️', fr: 'Podcasts', en: 'Podcasts' },
  world: { e: '🌍', fr: 'Le Monde vu du Poulailler', en: 'World Roost' },
  french: { e: '🇫🇷', fr: 'Le Poulailler <span class="nb">Bleu-Blanc-Rouge</span>', en: 'French Coop' },
  f1: { e: '🏎️', fr: 'Formule 1', en: 'F1' },
  motogp: { e: '🏍️', fr: 'Moto GP', en: 'MotoGP' },
  crypto: { e: '🪙', fr: 'La Crypto-Basse-Cour', en: 'Crypto Coop' },
  francis: { e: '🐓', fr: 'Le Micro du Coq', en: 'Posts by Francis' },
  hot: { e: '🔞', fr: 'Le Poulailler Interdit', en: 'Hot Wings' },
}
// Windows n'a pas d'emoji drapeau (il ecrit « FR ») : on montre le drapeau dessine du site.
// L'emoji devant, sauf pour Le Poulailler Interdit 🔞, ou il suit.
const nomRubrique = (r) => { const e = `<span aria-hidden="true"${r === RUBRIQUES.hot ? '' : ' class="emo"'}>${r.e === '🇫🇷' ? DRAPEAUX.fr : r.e}</span>`, nom = t(r.fr, r.en); return r === RUBRIQUES.hot ? nom + '&nbsp;' + e : e + nom }

/* ---------- Memoire locale (jamais bloquante : navigation privee, stockage plein...) ---------- */
const memoire = {
  lire(k) { try { return localStorage.getItem(k) } catch { return null } },
  ecrire(k, v) { try { localStorage.setItem(k, v) } catch { /* rien */ } },
  oublier(k) { try { localStorage.removeItem(k) } catch { /* rien */ } },
  json(k) { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } },
}

// Lu par connect-wallet.html (depot Wallet) : une partie lancee d'ici revient sur la page wallet du site.
try { sessionStorage.setItem('site_web', '1') } catch { /* rien */ }

/* ---------- Compteur de visites : des totaux par jour, sans cookie ni rien qui designe le visiteur (fonction site-visit, mentions.html) ---------- */
// L'appareil retient la date de sa derniere visite, pour n'etre compte qu'une fois par jour, et le refus du visiteur.
const compteur = {
  impose: navigator.globalPrivacyControl === true || navigator.doNotTrack === '1',   // refus deja donne au navigateur
  refus() { return this.impose || memoire.lire('sans_compteur') === '1' },
  dire(quoi) {
    if (location.hostname !== 'franclecoq.github.io' || navigator.webdriver || this.refus()) return
    fetch(CONFIG.api + '/site-visit', { method: 'POST', body: JSON.stringify(quoi), keepalive: true, credentials: 'omit' }).catch(() => { /* une visite de moins */ })
  },
  page(page, jeu) {
    if (this.refus()) return
    const jour = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' })
    let de = '', nouveau = memoire.lire('visite') !== jour
    try { de = new URL(document.referrer).hostname } catch { /* arrivee directe */ }
    memoire.ecrire('visite', jour)
    if (memoire.lire('visite') !== jour) nouveau = de !== location.hostname   // rien ne se garde ici (navigation privee)
    this.dire({ page: page || 'mentions', langue, ...(jeu ? { jeu } : {}), ...(nouveau ? { nouveau, de: de === location.hostname ? '' : de } : {}) })
  },
}

/* ---------- Langue ---------- */
// Chaque jeu garde sa langue sous son propre nom : le drapeau du site les regle toutes.
const LANGUES_JEUX = ['flccb_lang', 'flc_lang', 'cm_lang', 'flcr_lang', 'cs_lang', 'francCoqLang', 'lcfLang', 'flcmm_lang', 'francis_lang', 'hormuz_lang']
// ?lang=fr ou ?lang=en dans l'adresse : une version par langue pour les moteurs de recherche.
const demandee = new URLSearchParams(location.search).get('lang')
let langue = /^(fr|en)$/.test(demandee) ? demandee : memoire.lire('site_lang')
// Le lien d'un podcast (?ecouter=) montre le site dans sa langue sans changer le choix du visiteur.
if (demandee && langue === demandee && !/[?&]ecouter=/.test(location.search)) [...LANGUES_JEUX, 'site_lang'].forEach((k) => memoire.ecrire(k, langue))
if (langue !== 'fr' && langue !== 'en') langue = /^fr/i.test(navigator.language || 'fr') ? 'fr' : 'en'
document.documentElement.lang = langue

const t = (fr, en) => `<span lang="fr">${fr}</span><span lang="en">${en}</span>`
const dit = (fr, en) => (langue === 'fr' ? fr : en)

/* ---------- Dates, et photo en grand : le fil et la page Podcasts ---------- */
const cleJour = (d) => d.toLocaleDateString('sv')
function nomJour(d) {
  const hier = new Date(); hier.setDate(hier.getDate() - 1)
  if (cleJour(d) === cleJour(new Date())) return dit('Aujourd’hui', 'Today')
  if (cleJour(d) === cleJour(hier)) return dit('Hier', 'Yesterday')
  return d.toLocaleDateString(dit('fr-FR', 'en-GB'), { weekday: 'long', day: 'numeric', month: 'long' })
}
const heure = (d) => d.toLocaleTimeString(dit('fr-FR', 'en-GB'), { hour: '2-digit', minute: '2-digit' })
function agrandir(img) {
  const d = document.createElement('dialog'), grande = document.createElement('img'), x = document.createElement('button')
  d.className = 'loupe'; grande.src = img.currentSrc || img.src; grande.alt = img.alt
  x.type = 'button'; x.textContent = '✕'; x.setAttribute('aria-label', dit('Fermer', 'Close'))
  d.append(grande, x); document.body.append(d)
  d.addEventListener('click', () => d.close()); d.addEventListener('close', () => d.remove())
  d.showModal()
}
// Images et films des jeux : une version par langue, sous le meme nom. L'anglaise est dans le dossier en/.
const visuel = (f) => f.replace(/^(img\/jeux|video)\/(en\/)?/, langue === 'en' ? '$1/en/' : '$1/')
document.addEventListener('langue', () => document.querySelectorAll('img[src^="img/jeux/"]').forEach((i) => { i.src = visuel(i.getAttribute('src')) }))
const echapper = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

// Pour les moteurs de recherche : l'adresse officielle de la page, et ses deux versions.
function referencer() {
  const jeu = new URLSearchParams(location.search).get('j'), base = location.origin + location.pathname.replace(/index\.html$/, '')
  const adresse = (l) => base + '?' + (jeu ? 'j=' + encodeURIComponent(jeu) + '&' : '') + 'lang=' + l
  const poser = (rel, hreflang, href) => {
    let l = document.head.querySelector(`link[rel=${rel}]` + (hreflang ? `[hreflang=${hreflang}]` : ''))
    if (!l) { l = document.createElement('link'); l.rel = rel; if (hreflang) l.hreflang = hreflang; document.head.append(l) }
    l.href = href
  }
  poser('canonical', '', adresse(langue)); poser('alternate', 'fr', adresse('fr')); poser('alternate', 'en', adresse('en'))
}

function appliquerLangue() {
  document.documentElement.lang = langue
  const titre = document.querySelector('title')
  if (titre?.dataset[langue]) document.title = titre.dataset[langue]
  const resume = document.querySelector('meta[name=description]')
  if (resume?.dataset[langue]) resume.content = resume.dataset[langue]
  referencer()
  document.querySelectorAll('[data-label-fr]').forEach((e) => e.setAttribute('aria-label', e.dataset[langue === 'fr' ? 'labelFr' : 'labelEn']))
  document.querySelectorAll('[data-ph-fr]').forEach((e) => { e.placeholder = e.dataset[langue === 'fr' ? 'phFr' : 'phEn'] })
  document.querySelectorAll('.lang button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.l === langue)))
}
function choisirLangue(l) {
  langue = l
  const u = new URL(location.href)
  if (u.searchParams.has('lang')) { u.searchParams.set('lang', l); history.replaceState(null, '', u) }
  memoire.ecrire('site_lang', l)
  LANGUES_JEUX.forEach((k) => memoire.ecrire(k, l))
  appliquerLangue()
  document.dispatchEvent(new Event('langue'))
}

/* ---------- Jeux : meme adresse que le site, sinon le portefeuille ne les debloque pas ---------- */
const BASE_JEUX = [new URL(CONFIG.jeux).host, 'localhost', '127.0.0.1'].includes(location.hostname) ? '/' : CONFIG.jeux
const lienJeu = (jeu) => BASE_JEUX + jeu.url
// Un jeu jamais ouvert demarre dans la langue du site ; un choix deja fait dans le jeu est respecte.
const preparerJeux = () => LANGUES_JEUX.forEach((k) => { if (!memoire.lire(k)) memoire.ecrire(k, langue) })
const surTelephone = () => matchMedia('(max-width:860px),(pointer:coarse) and (max-width:1100px)').matches

/* ---------- Portefeuille : adresse publique et dernier statut connu, sur cet appareil seulement ---------- */
const portefeuille = {
  CLES: ['flc_holder', 'flccb_holder', 'flcmm_holder', 'flcr_holder'],
  etat() { return memoire.json('site_wallet') },
  // Renvoie l'etat a jour, ou { erreur: 'address' | 'rate' | 'network' } sans toucher au statut connu.
  // Rien n'est ecrit cote serveur : la meme adresse peut servir ici et sur Telegram, sur autant d'appareils qu'on veut.
  async verifier(adresse) {
    let r, d
    try {
      r = await fetch(CONFIG.api + '/site-wallet', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ address: adresse }) })
      d = await r.json()
    } catch { return { erreur: 'network' } }
    if (!r.ok || !d.ok) return { erreur: ['address', 'rate'].includes(d?.error) ? d.error : 'network' }
    const etat = { adresse, chaine: d.chain, holder: !!d.hasFranc, solde: d.balance, le: Date.now() }
    memoire.ecrire('site_wallet', JSON.stringify(etat))
    this.appliquer(etat)
    return etat
  },
  appliquer(etat) {
    if (etat?.holder) {
      this.CLES.forEach((k) => memoire.ecrire(k, 'true'))
      memoire.ecrire('flc_balance', String(etat.solde)); memoire.ecrire('flcmm_balance', String(etat.solde)); memoire.ecrire('flc_reason', etat.chaine); memoire.ecrire('flc_walletLinked', 'true')
    } else {
      this.CLES.concat('flc_balance', 'flcmm_balance', 'flc_reason', 'flc_walletLinked').forEach((k) => memoire.oublier(k))
    }
    document.dispatchEvent(new Event('portefeuille'))
  },
  deconnecter() { memoire.oublier('site_wallet'); this.appliquer(null) },
  // Le solde est affiche sur chaque page : on le reverifie au plus une fois par heure, sans bloquer la page.
  entretenir() { const e = this.etat(); if (e && Date.now() - e.le > 3600000) this.verifier(e.adresse) },
}

/* ---------- Cours du $FRANC : prix d'un jeton en dollars, releve chaque heure par Supabase ---------- */
// { solana: { price, at, live, points: [[secondes, prix], ...] }, ton: ... }, ou null si le service ne repond pas.
let coursDemande
const lireCours = () => coursDemande ||= fetch(CONFIG.api + '/franc-cours').then((r) => r.ok ? r.json() : null).then((d) => d?.ok ? d.chains : null).catch(() => null).then((c) => { if (!c) coursDemande = null; return c })
// { sol: { usd, pct }, gram: { usd, pct } } : le SOL et le GRAM eux-memes, variation sur 24 h.
let marcheDemande
const lireMarche = () => marcheDemande ||= fetch(CONFIG.api + '/franc-cours?coins=1').then((r) => r.ok ? r.json() : null).catch(() => null)
const nombre = (n, options) => n.toLocaleString(dit('fr-FR', 'en-GB'), options)
const dollars = (n) => {
  const petit = n > 0 && n < .01, v = nombre(petit ? .01 : n, n >= 100 || n === 0 ? { maximumFractionDigits: 0 } : { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  return (petit ? '< ' : '') + dit(v + '\u00a0$', '$' + v)
}
// Market cap : « 1,95 k$ », « 474 $ ».
const capital = (n) => {
  if (n < 1000) return dollars(n)
  const [part, lettre] = n < 1e6 ? [1e3, 'k'] : [1e6, 'M'], v = nombre(n / part, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  return dit(v + '\u00a0' + lettre + '$', '$' + v + lettre.toUpperCase())
}
// Variation du cours sur 24 h, en %. null : cours pas en direct, ou aucun releve de la veille.
const variation = (c) => {
  const points = c?.points || [], [fin] = points.slice(-1)
  if (!c?.live || !fin) return null
  const [veille] = points.filter(([s]) => s <= fin[0] - 86400 + 1800).slice(-1)
  return veille && veille[0] >= fin[0] - 30 * 3600 ? (c.price / veille[1] - 1) * 100 : null
}
// « ▲ 0,79 % », le triangle en couleur ; avec signe : « ▲ +0,79 % ».
const pourCent = (pct, signe) => {
  const sens = Math.abs(pct) < .005 ? '' : pct > 0 ? 'hausse' : 'baisse'
  return `<span class="var ${sens}">${sens ? `<i aria-hidden="true">${pct > 0 ? '▲' : '▼'}</i>` : ''}${nombre(signe ? pct : Math.abs(pct), { minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: signe ? 'exceptZero' : 'never' })}${dit('\u00a0%', '%')}</span>`
}

/* ---------- En-tete, menu, pied ---------- */
const DRAPEAUX = {
  fr: '<svg viewBox="0 0 32 22" aria-hidden="true"><path fill="#fff" d="M0 0h32v22H0z"/><path fill="#0055A4" d="M0 0h10.7v22H0z"/><path fill="#EF4135" d="M21.3 0H32v22H21.3z"/></svg>',
  en: '<svg viewBox="0 0 32 22" aria-hidden="true"><path fill="#012169" d="M0 0h32v22H0z"/><path stroke="#fff" stroke-width="4.4" d="m0 0 32 22M32 0 0 22"/><path stroke="#C8102E" stroke-width="1.7" d="m0 0 32 22M32 0 0 22"/><path stroke="#fff" stroke-width="7.2" d="M16 0v22M0 11h32"/><path stroke="#C8102E" stroke-width="4.2" d="M16 0v22M0 11h32"/></svg>',
}
const TRAITS = {
  actu: '<path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M8 9h5M8 13h5"/>',
  jeux: '<path d="M7 8h10a4 4 0 0 1 4 4.5l-.5 3.5a2.4 2.4 0 0 1-4.2 1.2L14.5 15h-5l-1.8 2.2A2.4 2.4 0 0 1 3.5 16L3 12.5A4 4 0 0 1 7 8zM8 10.5v3M6.5 12h3M16 11.5v.01M18 13v.01"/>',
  franc: '<path d="M12 3c3.6 0 6.5 5.5 6.5 10a6.5 6.5 0 0 1-13 0C5.5 8.5 8.4 3 12 3zM10.5 17V9.5h4M10.5 13h3"/>',
  podcasts: '<path d="M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v4M9 21h6"/>',
  nous: '<path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c.6-4 4-6 8-6s7.4 2 8 6"/>',
}

// L'heure du visiteur, un chiffre par case pour que rien ne bouge d'une seconde a l'autre.
function battreHeure(cases) {
  const d = new Date(), chiffres = [d.getHours(), d.getMinutes(), d.getSeconds()].map((n) => String(n).padStart(2, '0')).join('')
  cases.forEach((c, i) => { if (c.textContent !== chiffres[i]) c.textContent = chiffres[i] })
  setTimeout(battreHeure, 1005 - d.getMilliseconds(), cases)
}

function monterPage(page) {
  const jeuOuvert = page === 'jeux' ? new URLSearchParams(location.search).get('j') : ''
  const lien = (href, texte, actif, classe = '') => `<a href="${href}" class="${classe}"${actif ? ' aria-current="page"' : ''}>${texte}</a>`
  const reseaux = Object.entries(CONFIG.reseaux).filter(([, url]) => /^https:\/\//.test(url)).map(([nom, url]) =>
    `<a href="${echapper(url)}" target="_blank" rel="noopener" aria-label="${NOMS_RESEAUX[nom]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONES[nom]}"/></svg></a>`).join('')

  const tete = document.createElement('div')
  tete.innerHTML = `<a class="skip" href="#contenu">${t('Aller au contenu', 'Skip to content')}</a>
  <header class="top">
    <div class="lang" role="group" aria-label="Langue / Language">
      <button type="button" data-l="fr" aria-label="Français">${DRAPEAUX.fr}</button>
      <button type="button" data-l="en" aria-label="English">${DRAPEAUX.en}</button>
    </div>
    <div class="coin">
      <div class="horloge" aria-hidden="true"><span></span><span></span><i>:</i><span></span><span></span><i>:</i><span></span><span></span></div>
      <p class="tendance" hidden></p>
    </div>
    <a class="brand" href="index.html" lang="">Le Coq Français</a>
    <a class="bourse" href="wallet.html"></a>
    <div class="socials">${reseaux}</div>
  </header>`
  document.body.prepend(...tete.childNodes)

  const contenu = document.getElementById('contenu')
  const shell = document.createElement('div')
  shell.className = 'shell'
  contenu.replaceWith(shell)
  shell.innerHTML = `<nav class="side" data-label-fr="Menu principal" data-label-en="Main menu">
    ${lien('index.html#tout', t('Fil d’actu en continu', 'Nonstop news feed'), page === 'actu', 'lv1 fil-tout')}
    ${lien('franc.html', '$FRANC', page === 'franc', 'lv1')}
    <ul><li>${lien('wallet.html', '<span class="etat-wallet"></span>', page === 'wallet')}</li></ul>
    ${lien('index.html#hot', nomRubrique(RUBRIQUES.hot), false, 'lv1 rub-hot')}
    ${lien('podcasts.html', 'Podcasts&nbsp;<span aria-hidden="true">🎙️</span>', page === 'podcasts', 'lv1')}
    ${lien('jeux.html', t('Jeux', 'Games'), page === 'jeux' && !jeuOuvert, 'lv1')}
    <ul class="jeux">${JEUX.map((j) => `<li>${lien('jeu.html?j=' + j.slug, t(echapper(j.fr.nom), echapper(j.en.nom)), j.slug === jeuOuvert)}</li>`).join('')}</ul>
    ${lien('nous.html', t('Qui sommes-nous ?', 'About us'), page === 'nous', 'lv1')}
  </nav>`
  shell.append(contenu)
  battreHeure(document.querySelectorAll('.horloge span'))

  const onglet = (id, href, texte, actif, classe = '') => `<a href="${href}" class="${classe}"${actif ? ' aria-current="page"' : ''}>${TRAITS[id] ? `<svg viewBox="0 0 24 24" aria-hidden="true">${TRAITS[id]}</svg>` : `<span class="signe" aria-hidden="true">${id}</span>`}${texte}</a>`
  const pied = document.createElement('div')
  pied.innerHTML = `<footer class="pied">
    <p>${t('Le $FRANC est un jeton communautaire très volatil. N’y mets que ce que tu acceptes de perdre.', '$FRANC is a highly volatile community token. Only put in what you can afford to lose.')}</p>
    <p>© 2026 Francis Le Coq. ${t('Tous droits réservés. Toute reproduction des jeux, des dessins ou des textes est interdite.', 'All rights reserved. Copying the games, artwork or texts is prohibited.')}</p>
    <p><a href="mentions.html">${t('Mentions légales et données', 'Legal notice and data')}</a></p>
  </footer>
  <nav class="tabs" data-label-fr="Menu principal" data-label-en="Main menu">
    ${onglet('actu', 'index.html', t('Actu', 'News'), page === 'actu', 'fil-tout')}
    ${onglet('franc', 'franc.html', '$FRANC', page === 'franc' || page === 'wallet')}
    ${onglet(RUBRIQUES.hot.e, 'index.html#hot', t('Interdit', 'Adults'), false, 'rub-hot')}
    ${onglet('podcasts', 'podcasts.html', 'Podcasts', page === 'podcasts')}
    ${onglet('jeux', 'jeux.html', t('Jeux', 'Games'), page === 'jeux')}
    ${onglet('nous', 'nous.html', t('Qui ?', 'About'), page === 'nous')}
  </nav>`
  document.body.append(...pied.childNodes)

  document.querySelectorAll('.lang button').forEach((b) => b.addEventListener('click', () => choisirLangue(b.dataset.l)))
  // Partout ou l'etat du wallet est ecrit : point vert connecte, point rouge sinon (voir .point dans site.css).
  const direWallet = () => {
    const e = portefeuille.etat()
    document.documentElement.classList.toggle('wallet-on', !!e)
    document.querySelectorAll('.etat-wallet').forEach((s) => { s.innerHTML = '<i class="point"></i>' + (e ? t('Wallet connecté', 'Wallet connected') : t('Connecter mon wallet', 'Connect wallet')) })
  }
  // En haut a droite : connecte ou non, montant en $FRANC, puis sa valeur theorique au dernier cours connu.
  const direBourse = async () => {
    const b = document.querySelector('.bourse'), e = portefeuille.etat()
    if (!e) { b.innerHTML = `<b><i class="point"></i>${t('Wallet non connecté', 'Wallet not connected')}</b><i>${t('Le connecter', 'Connect it')}</i>`; return }
    const solde = Number(e.solde) || 0, entier = nombre(solde, { maximumFractionDigits: solde < 100 ? 2 : 0 }).replace(/\u202f/g, '\u00a0')
    const ecrire = (valeur) => { b.innerHTML = `<span class="lu">${t('Wallet connecté', 'Wallet connected')}</span><b><i class="point"></i><span class="long">${entier}</span><span class="court">${solde < 1e5 ? entier : nombre(solde, { notation: 'compact', maximumFractionDigits: 1 })}</span> $FRANC</b><i>${valeur}</i>` }
    if (!coursDemande) ecrire('&nbsp;')
    const cours = (await lireCours())?.[e.chaine], prix = cours?.price, pct = variation(cours)
    // A cote de la valeur : le cours de la blockchain du wallet, depuis 24 h.
    const depuis = pct === null ? '' : ` <span title="${dit('Cours du $FRANC sur 24 h', '$FRANC price over 24 h')}">(${pourCent(pct, true)})</span>`
    if (portefeuille.etat()?.adresse === e.adresse) ecrire(prix || !solde ? '~' + echapper(dollars(solde * (prix || 0))) + depuis : '&nbsp;')
  }
  // Sous l'heure, sur grand ecran seulement : le SOL et le GRAM, les monnaies des deux blockchains, depuis 24 h.
  const ecran = matchMedia('(min-width:861px)')
  const direTendance = async () => {
    if (!ecran.matches) return
    const p = document.querySelector('.tendance'), marche = await lireMarche()
    const lus = [['sol', '$SOL'], ['gram', '$GRAM']].filter(([c]) => marche?.[c]).map(([c, nom]) => [nom, marche[c]])
    p.hidden = !lus.length
    p.title = dit('Sur 24 h : ', 'Over 24 h: ') + lus.map(([nom, c]) => nom + ' ' + dollars(c.usd)).join(', ')
    p.innerHTML = lus.map(([nom, c]) => `<span class="nb">${nom} ${pourCent(c.pct)}</span>`).join('<span class="sep"> / </span>')
  }
  document.addEventListener('langue', direTendance); ecran.addEventListener('change', direTendance)
  direTendance(); setInterval(() => { if (!document.hidden) { marcheDemande = null; direTendance() } }, 600000)
  for (const quand of ['portefeuille', 'langue']) document.addEventListener(quand, direBourse)
  document.addEventListener('portefeuille', direWallet)
  direWallet()
  direBourse()
  appliquerLangue()
  portefeuille.entretenir()
  compteur.page(page, jeuOuvert)
  // Francis arrive une fois la page prete, pour ne rien ralentir.
  const venir = () => { const f = (src) => new Promise((ok, ko) => { const e = document.createElement('script'); e.src = src; e.onload = ok; e.onerror = ko; document.head.append(e) }); f('js/puppet.js?v=7').then(() => f('js/coq.js?v=9')).then(() => Coq.demarrer()).catch(() => {}) }
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) (document.readyState === 'complete' ? venir() : addEventListener('load', venir))
}
