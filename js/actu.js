// ================================================================
//  Fil d'actu. Les textes viennent de la fonction site-feed ; ils sont
//  relus noeud par noeud : seuls le gras, l'italique et les liens
//  https passent, tout le reste devient du texte simple.
// ================================================================
const PAR_PAGE = 20, PERIODE = 5 * 60000, DUREE = 72 * 3600000   // le site garde 72 h, la suite est sur Telegram
const recent = (i) => Date.parse(i.le) > Date.now() - DUREE
const fil = { items: memoire.json('site_fil') || [], attente: [], vus: PAR_PAGE, rubrique: 'tout', maj: 0, panne: false, essai: false }
const $ = (id) => document.getElementById(id)

function nettoyer(html) {
  const sortie = document.createDocumentFragment()
  const doc = new DOMParser().parseFromString(html, 'text/html')
  const copier = (de, vers) => de.childNodes.forEach((n) => {
    if (n.nodeType === 3) return vers.append(n.textContent)
    if (n.nodeType !== 1) return
    const nom = n.localName
    if (['script', 'style', 'template', 'iframe', 'object'].includes(nom)) return
    if (nom === 'a' && /^https:\/\//i.test(n.getAttribute('href') || '')) {
      const a = document.createElement('a'); a.href = n.getAttribute('href'); a.target = '_blank'; a.rel = 'noopener nofollow'; copier(n, a); return vers.append(a)
    }
    if (['b', 'strong', 'i', 'em'].includes(nom)) { const e = document.createElement(nom); copier(n, e); return vers.append(e) }
    copier(n, vers)
  })
  copier(doc.body, sortie)
  return sortie
}
const nu = (html) => nettoyer(html).textContent.trim()

// « 🚨 titre, ligne vide, texte », ou une edition : « <b>⏰ Crypto Matin</b> » puis des sections.
function decouper(texte) {
  const blocs = texte.split(/\n\s*\n/).map((b) => b.trim()).filter((b) => b && !b.includes('📷'))
  let edition = '', titre = ''
  if (blocs.length > 1 && /^<b>[^\n]*<\/b>$/.test(blocs[0])) edition = nu(blocs.shift()).replace(/^[^\p{L}\p{N}]+/u, '')
  const lignes = blocs.map((b) => b.split('\n'))
  for (const l of lignes) {
    const i = l.findIndex((x) => /^🚨/u.test(x.trim()))
    if (i >= 0) { titre = nu(l.splice(i, 1)[0]); if (edition) l.splice(0, i); break }
  }
  // Un post tout simple n'a pas de titre : son texte reste un texte.
  if (!titre && lignes.length && !(lignes.length === 1 && lignes[0].length === 1 && lignes[0][0].length > 90)) titre = nu(lignes[0].shift())
  return { edition, titre: titre.replace(/^🚨\s*/u, ''), corps: lignes.filter((l) => l.join('').trim()) }
}

const cleJour = (d) => d.toLocaleDateString('sv')
function nomJour(d) {
  const hier = new Date(); hier.setDate(hier.getDate() - 1)
  if (cleJour(d) === cleJour(new Date())) return dit('Aujourd’hui', 'Today')
  if (cleJour(d) === cleJour(hier)) return dit('Hier', 'Yesterday')
  return d.toLocaleDateString(dit('fr-FR', 'en-GB'), { weekday: 'long', day: 'numeric', month: 'long' })
}
const heure = (d) => d.toLocaleTimeString(dit('fr-FR', 'en-GB'), { hour: '2-digit', minute: '2-digit' })

function ligne(item) {
  const d = new Date(item.le), { edition, titre, corps } = decouper(item[langue] || item.fr || item.en), r = RUBRIQUES[item.rubrique] || GOLDEN
  const li = document.createElement('li'); li.className = 'c-' + item.rubrique
  const quand = document.createElement('time'); quand.dateTime = item.le; quand.textContent = heure(d)
  const bloc = document.createElement('div'); bloc.className = 'corps'
  const rub = document.createElement('span'); rub.className = 'rub'; rub.innerHTML = nomRubrique(r)
  if (edition) { const e = document.createElement('em'); e.textContent = ' · ' + edition; rub.append(e) }
  bloc.append(rub)
  if (titre) { const h = document.createElement('h3'); h.textContent = titre; bloc.append(h) }
  for (const lignes of corps) {
    const p = document.createElement('p')
    lignes.forEach((l, i) => { if (i) p.append(document.createElement('br')); p.append(nettoyer(l)) })
    bloc.append(p)
  }
  const vue = item.media && (item.photo || Date.now() - Date.parse(item.le) > 1200000) ? media(item, titre) : null
  if (vue) bloc.append(vue)   // le texte d'abord, l'image dessous
  if (/^https:\/\/t\.me\//.test(item.lien)) {
    const pied = document.createElement('div'); pied.className = 'pied-actu'
    if (item.media && !vue) pied.append(boutonTelegram(item))
    const a = document.createElement('a'); a.className = 'src'; a.href = item.lien; a.target = '_blank'; a.rel = 'noopener'
    a.textContent = item.rubrique === 'golden' ? dit('Voir dans le groupe privé', 'See in the private group') : dit('Réagir sur Telegram', 'React on Telegram')
    pied.append(a); bloc.append(pied)
  }
  li.append(quand, bloc)
  return li
}

/* ---------- Photos et videos, dans la page ----------
   Copie GitHub d'abord (72 h). Une actu de moins de 20 minutes n'y est pas forcement encore : son adresse directe
   passe alors devant. Aucune des deux ne repond : on revient au message de Telegram, au clic. */
const FRAICHE = 20 * 60000
const adresses = (item, copie, direct) => (Date.now() - Date.parse(item.le) < FRAICHE ? [direct, copie] : [copie, direct]).filter((u) => /^https:\/\//.test(u || ''))
function boutonTelegram(item) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'voir'
  b.textContent = item.media === 'video' ? dit('Voir la vidéo', 'Watch the video') : dit('Voir la photo', 'See the photo')
  b.addEventListener('click', () => { const pied = b.parentElement; b.remove(); pied.before(telegram(item.id)) })
  return b
}
function media(item, titre) {
  const f = document.createElement('figure'), b = document.createElement('button'), img = document.createElement('img'), video = item.media === 'video'
  f.className = 'media' + (video ? ' film' : ''); f.style.setProperty('--r', item.ratio || .5625)
  const suite = adresses(item, `${CONFIG.medias}${item.id}-${langue}.jpg`, item.photo?.[langue])
  img.alt = titre; img.loading = 'lazy'; img.decoding = 'async'; img.src = suite.shift()
  img.addEventListener('load', () => { f.style.setProperty('--r', (img.naturalHeight / img.naturalWidth).toFixed(4)); f.classList.add('la') })
  img.addEventListener('error', () => {
    if (suite.length) { img.src = suite.shift(); return }
    if (video && f.querySelector('video')) return
    const pied = f.parentElement?.querySelector('.pied-actu')
    f.remove(); pied?.prepend(boutonTelegram(item))
  })
  b.type = 'button'; b.setAttribute('aria-label', (video ? dit('Lire la vidéo : ', 'Play the video: ') : dit('Agrandir la photo : ', 'Enlarge the photo: ')) + titre)
  b.addEventListener('click', () => { video ? lireVideo(item, f, b) : agrandir(img) })
  b.append(img); f.append(b)
  return f
}
// GitHub sert ses fichiers sans dire que ce sont des videos : on la charge en entier, puis on la lit d'ici.
async function lireVideo(item, f, b) {
  if (f.classList.contains('charge')) return
  f.classList.add('charge')
  const v = document.createElement('video'); v.controls = v.playsInline = v.autoplay = true
  const jouer = (src) => new Promise((ok, non) => { v.oncanplay = ok; v.onerror = non; v.src = src })
  for (const u of adresses(item, `${CONFIG.medias}${item.id}.mp4`, item.video)) {
    try {
      if (!u.startsWith(CONFIG.medias)) await jouer(u)
      else {
        const rep = await fetch(u); if (!rep.ok) continue
        await jouer(URL.createObjectURL(new Blob([await rep.arrayBuffer()], { type: 'video/mp4' })))
      }
      f.classList.remove('charge'); f.classList.add('joue'); v.oncanplay = v.onerror = null
      f.style.setProperty('--r', (v.videoHeight / v.videoWidth || .5625).toFixed(4))
      b.replaceWith(v); v.focus({ preventScroll: true }); v.play().catch(() => { /* le visiteur appuiera sur lecture */ })
      return
    } catch { /* adresse suivante */ }
  }
  f.replaceWith(telegram(item.id))
}
function agrandir(img) {
  const d = document.createElement('dialog'), grande = document.createElement('img'), x = document.createElement('button')
  d.className = 'loupe'; grande.src = img.currentSrc || img.src; grande.alt = img.alt
  x.type = 'button'; x.textContent = '✕'; x.setAttribute('aria-label', dit('Fermer', 'Close'))
  d.append(grande, x); document.body.append(d)
  d.addEventListener('click', () => d.close()); d.addEventListener('close', () => d.remove())
  d.showModal()
}

// Secours : le message de Telegram, affiche par Telegram. Charge seulement au clic. La fenetre annonce sa hauteur par un message.
const GROUPE = CONFIG.reseaux.telegram.split('/').pop()
function telegram(id) {
  const f = document.createElement('iframe')
  f.className = 'tg-post'; f.title = dit('Message Telegram', 'Telegram post'); f.src = `https://t.me/${GROUPE}/${id}?embed=1&userpic=false`
  f.allow = 'fullscreen; autoplay'
  return f
}
addEventListener('message', (e) => {
  if (e.origin !== 'https://t.me') return
  const f = [...document.querySelectorAll('.tg-post')].find((x) => x.contentWindow === e.source)
  let d; try { d = JSON.parse(e.data) } catch { return }
  if (f && d?.event === 'resize' && d.height > 40) f.style.height = Math.min(2000, Math.ceil(d.height)) + 'px'
})

/* ---------- Rubrique 18+ : apres confirmation de l'age, les actus et l'entree du groupe prive ----------
   Les messages de Hot Wings restent sur Telegram : sans leur photo, ils ne se comprennent pas. */
const GOLDEN = { e: '🏆🔞', fr: 'Le Poulailler VIP', en: 'Golden Rooster' }   // le General du groupe prive, jamais dans le menu ni dans le fil general
const hot = { ok: false, items: null }
function ouvrirHot() { hot.ok = true; afficher(); chargerHot() }
async function chargerHot() {
  try {
    const rep = await fetch(CONFIG.api + '/site-feed?hot=1')
    if (!rep.ok) throw new Error(rep.status)
    hot.items = (await rep.json()).items.filter((i) => i.rubrique === 'golden' && recent(i))
  } catch { hot.items ||= [] }
  if (fil.rubrique === 'hot') afficher()
}

function afficher() {
  const r = fil.rubrique, zone = $('fil'), chaud = r === 'hot'
  const choisis = chaud ? (hot.ok && hot.items) || [] : fil.items.filter((i) => RUBRIQUES[i.rubrique] && i.rubrique !== 'hot' && recent(i) && (r === 'tout' || i.rubrique === r)).concat(podcastsDuFil(r)).sort((a, b) => (a.le < b.le ? 1 : -1))
  document.querySelectorAll('[class*="rub-"],.fil-tout').forEach((a) => { a.classList.contains('rub-' + r) || (a.classList.contains('fil-tout') && !chaud) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current') })
  $('titre-fil').innerHTML = r === 'tout' ? t('Fil d’actu en continu', 'Nonstop news feed') : nomRubrique(RUBRIQUES[r])
  $('avis-hot').hidden = !chaud || hot.ok; $('entree-hot').hidden = !chaud || !hot.ok; $('etat').hidden = chaud
  $('devise').hidden = r !== 'tout'
  zone.replaceChildren()
  let jour = '', liste
  for (const item of choisis.slice(0, fil.vus)) {
    const d = new Date(item.le)
    if (cleJour(d) !== jour) {
      jour = cleJour(d)
      const h = document.createElement('div'), nom = document.createElement('h2'); h.className = /^(Auj|Hier|Tod|Yes)/.test(nomJour(d)) ? 'jour' : 'jour avant'; nom.textContent = nomJour(d); h.append(nom)
      const point = r === 'tout' && pastille(jour); if (point) h.append(point)   // le dernier point de ce jour-la
      liste = document.createElement('ul'); liste.className = 'actus'
      zone.append(h, liste)
    }
    liste.append(item.pod ? lignePodcast(item) : ligne(item))
  }
  etatPod()
  $('plus').hidden = choisis.length <= fil.vus
  $('fin').hidden = !$('plus').hidden || !choisis.length || chaud
  $('vide').hidden = !!choisis.length || chaud
  $('vide').innerHTML = fil.panne
    ? t(`Le fil ne répond pas pour l’instant. Les mêmes actus sont sur <a href="${CONFIG.reseaux.telegram}">Telegram</a>.`, `The feed is not responding right now. The same news is on <a href="${CONFIG.reseaux.telegram}">Telegram</a>.`)
    : !fil.essai ? t('Chargement des actus…', 'Loading the news…')
    : fil.rubrique === 'podcast' ? t('Le prochain podcast arrive bientôt : matin à 8h00, midi à 12h00, soir à 18h30.', 'The next podcast is coming soon: 8:00, 12:00 and 18:30, Paris time.')
    : t(`Aucune actu dans cette rubrique ces dernières 72 h. Les précédentes sont sur <a href="${CONFIG.reseaux.telegram}" target="_blank" rel="noopener">Telegram</a>.`, `No news in this section over the last 72 hours. Earlier stories are on <a href="${CONFIG.reseaux.telegram}" target="_blank" rel="noopener">Telegram</a>.`)
  dire()
}
function dire() {
  const e = $('etat'); e.classList.toggle('off', fil.panne)
  const h = fil.maj ? heure(new Date(fil.maj)) : ''
  e.lastElementChild.innerHTML = fil.panne ? t('Hors ligne : dernières actus gardées en mémoire', 'Offline: showing the last saved news')
    : h ? fil.rubrique === 'tout' ? t(`En direct, mis à jour à ${h}`, `Live, updated at ${h}`) : t(`Mis à jour à ${h}`, `Updated at ${h}`)   // plus court a cote du bouton
     : t('Connexion au fil…', 'Connecting to the feed…')
  $('neuf').hidden = !fil.attente.length
  const n = fil.attente.length
  $('neuf').firstElementChild.innerHTML = t(n > 1 ? `${n} nouvelles actus` : '1 nouvelle actu', n > 1 ? `${n} new stories` : '1 new story')
}

function fusionner(nouveaux) {
  const ids = new Set(nouveaux.map((i) => i.id))
  fil.items = nouveaux.concat(fil.items.filter((i) => !ids.has(i.id))).filter(recent).sort((a, b) => (a.le < b.le ? 1 : -1))
  memoire.ecrire('site_fil', JSON.stringify(fil.items))
}
async function charger(suite) {
  const dernier = suite && fil.items.concat(fil.attente).reduce((m, i) => (i.le > m ? i.le : m), '')
  try {
    const rep = await fetch(CONFIG.api + '/site-feed' + (dernier ? '?after=' + encodeURIComponent(dernier) : ''))
    if (!rep.ok) throw new Error(rep.status)
    const { items: recus, chars, podcasts } = await rep.json(), avant = pod.liste.length && pod.liste[0].id
    recevoirPodcasts(podcasts)
    // La longueur des actus se regle dans le bot : la devise la suit.
    if (chars) $('devise').querySelectorAll('b').forEach((b) => { b.textContent = chars })
    fil.panne = false; fil.essai = true; fil.maj = Date.now()
    if (!suite) { fil.items = []; fusionner(recus) }
    // Quelqu'un lit plus bas : on ne fait pas bouger la page sous ses yeux.
    else if (recus.length && scrollY > 300) { fil.attente = recus.concat(fil.attente); return dire() }
    else if (recus.length) fusionner(recus)
    else if (avant === (pod.liste[0]?.id || 0) || scrollY > 300) return dire()   // un nouveau podcast redessine le fil
  } catch { fil.panne = true; fil.essai = true }
  afficher()
  lienPodcast()
}
function montrerNouvelles() { fusionner(fil.attente); fil.attente = []; fil.vus = PAR_PAGE; afficher(); scrollTo({ top: 0 }) }

function lireAdresse() {
  const r = location.hash.slice(1)
  fil.rubrique = RUBRIQUES[r] ? r : 'tout'; fil.vus = PAR_PAGE
  afficher()
}

// Les rubriques, dans une liste qui s'ouvre sous son bouton. Le Poulailler Interdit a sa place dans le menu.
function menuRubriques() {
  const bouton = $('tri'), liste = $('tri-liste'), ouvrir = (oui) => { liste.hidden = !oui; bouton.setAttribute('aria-expanded', oui) }
  liste.innerHTML = `<li><a class="rub-tout" href="#tout"><span class="emo" aria-hidden="true">🗞️</span>${t('Toutes les actus', 'All the news')}</a></li>` + Object.entries(RUBRIQUES).filter(([id]) => id !== 'hot').map(([id, r]) => `<li><a class="rub-${id}" href="#${id}">${nomRubrique(r)}</a></li>`).join('')
  bouton.addEventListener('click', () => ouvrir(liste.hidden))
  liste.addEventListener('click', (e) => { if (e.target.closest('a')) { ouvrir(false); bouton.focus({ preventScroll: true }) } })
  document.addEventListener('click', (e) => { if (!e.target.closest('.tri')) ouvrir(false) })
  bouton.parentElement.addEventListener('focusout', (e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) ouvrir(false) })
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !liste.hidden) { ouvrir(false); bouton.focus() } })
}

function demarrerActu() {
  menuRubriques()
  // Trois jeux differents chaque jour.
  const n = Math.floor(Date.now() / 86400000)
  $('rail-jeux').innerHTML = [0, 1, 2].map((i) => JEUX[(n * 3 + i) % JEUX.length]).map((j) =>
    `<a class="mini" href="jeu.html?j=${j.slug}"><img src="${visuel(`img/jeux/${j.slug}.webp`)}" alt="" width="58" height="72"><span><b>${t(j.fr.nom, j.en.nom)}</b><span class="small muted">${t(GENRES[j.genre].fr, GENRES[j.genre].en)}</span></span></a>`).join('')
  addEventListener('hashchange', lireAdresse)
  document.addEventListener('langue', afficher)
  $('lien-hot').href = $('affiche-groupe').href = CONFIG.groupePrive; $('lien-membre').href = CONFIG.groupeMembre
  $('affiche-entree').addEventListener('click', ouvrirHot)
  $('plus').firstElementChild.addEventListener('click', () => { fil.vus += PAR_PAGE; afficher() })
  $('neuf').firstElementChild.addEventListener('click', montrerNouvelles)
  $('majeur').addEventListener('click', ouvrirHot)
  lireAdresse()
  charger(false)
  const relancer = () => { if (!document.hidden && Date.now() - fil.maj > PERIODE - 5000) { charger(!fil.panne && fil.items.length > 0); if (hot.ok) chargerHot() } }
  setInterval(relancer, PERIODE)
  document.addEventListener('visibilitychange', relancer)
}
