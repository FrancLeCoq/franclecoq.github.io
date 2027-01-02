// ================================================================
//  Podcasts : a droite de chaque jour, son dernier point et la liste (matin, midi, soir) ; et ceux du fil. Un seul lecteur pour toute la page : il continue quand le fil se redessine.
//  Les voix sont generees par IA, et le site le dit. ?ecouter=ID dans l'adresse ouvre la fenetre d'ecoute d'un podcast.
// ================================================================
// recap : le titre du podcast dans le fil (le meme que sur les reseaux, podcast/share.ts).
const POINTS = {
  morning: { e: '🌅', h: '07:00', fr: 'Point du matin', en: 'Morning brief', recap: ['DU MATIN', 'MORNING'] },
  midday: { e: '☀️', h: '14:00', fr: 'Point de la mi-journée', en: 'Midday brief', court: 'Mi-journée', recap: ['DE LA MI-JOURNÉE', 'MIDDAY'] },
  evening: { e: '🌙', h: '19:50', fr: 'Point du soir', en: 'Evening brief', recap: ['DU SOIR', 'EVENING'] },
}
// L'actu reste 72 heures, un podcast a theme soixante jours (comme site-feed).
const podGarde = (p, h = p.kind === 'special' ? 1440 : 72) => Date.parse(p.le) > Date.now() - h * 3600000
const pod = { liste: [], son: new Audio(), id: 0, langue: '' }
const SON_SUR = CONFIG.api.replace(/\/functions\/v1$/, '/storage/v1/object/public/podcasts/')
const podValides = (l) => (Array.isArray(l) ? l : []).filter((p) => Number.isInteger(p.id) && (POINTS[p.kind] || p.kind === 'special') && ['fr', 'en'].every((x) => p[x]?.title && String(p[x].audio).startsWith(SON_SUR)) && podGarde(p))
pod.liste = podValides(memoire.json('site_pod'))
pod.son.preload = 'none'
const echap = (s) => String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const dureePod = (s) => Math.floor(s / 60) + ' min' + (s % 60 ? ' ' + String(Math.round(s % 60)).padStart(2, '0') : '')
const sujetsDe = (p) => (Array.isArray(p[langue].topics) ? p[langue].topics : []).slice(0, 6), photoDe = (p) => (String(p[langue].photo || '').startsWith(SON_SUR) ? p[langue].photo : '')
// Dans le fil : le grand recap', sa duree (au quart de minute), puis les sujets, le gros titre d'abord s'il ne resume qu'un sujet.
const recapDe = (c) => dit(`🚨${c.e} LE GRAND RÉCAP' ${c.recap[0]}… EN AUDIO ! 🎧`, `🚨${c.e} THE BIG ${c.recap[1]} RECAP… IN AUDIO! 🎧`)
const chronoDe = (p) => { const d = dureePod(Math.max(15, Math.round(p[langue].seconds / 15) * 15)).replace(/^0 min /, ''); return dit(`⏱️ ${d} pour ne rien manquer de l'essentiel !`, `⏱️ ${d} to catch all the essentials!`) }
const motsDe = (t) => new Set(String(t).toLowerCase().normalize('NFD').match(/[a-z]{5,}/g) || [])
function unesDe(p) {
  const [un, ...suite] = sujetsDe(p), titre = p[langue].title, mots = motsDe(titre)
  return !un ? [] : suite.some((s) => [...motsDe(s)].some((m) => mots.has(m))) ? [un, ...suite] : [titre, ...suite]
}
const boutonPod = (p, classe = '') => `<button type="button" class="pod-jouer ${classe}" data-ecouter="${p.id}"><span aria-hidden="true"></span></button>`

/* ---------- Lecture ---------- */
function ecouter(id) {
  const p = pod.liste.find((x) => x.id === id), { son } = pod; if (!p) return
  if (pod.id === id && pod.langue === langue && !son.error) { son.paused ? son.play().catch(etatPod) : son.pause(); return }
  pod.id = id; pod.langue = langue; son.src = p[langue].audio; son.play().catch(etatPod)
  if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: p[langue].title, artist: 'Le Coq Français', artwork: [{ src: new URL('img/icone.png', location.href).href, type: 'image/png' }] })
  etatPod()
}
// Chaque bouton et chaque barre de la page suivent le lecteur.
function etatPod() {
  const { son } = pod, joue = pod.id && !son.paused && !son.ended, part = pod.id && son.duration ? son.currentTime / son.duration : 0
  document.querySelectorAll('[data-ecouter]').forEach((b) => {
    const p = pod.liste.find((x) => x.id === Number(b.dataset.ecouter)), ici = p && p.id === pod.id
    b.classList.toggle('joue', !!(ici && joue)); b.classList.toggle('charge', !!(ici && joue && son.readyState < 3))
    if (b.classList.contains('pod-jouer') && p) b.setAttribute('aria-label', (ici && joue ? dit('Mettre en pause : ', 'Pause: ') : dit('Écouter : ', 'Listen: ')) + p[langue].title)
  })
  document.querySelectorAll('[data-avance]').forEach((e) => e.style.setProperty('--p', Number(e.dataset.avance) === pod.id ? part.toFixed(4) : 0))
}
for (const e of ['play', 'playing', 'pause', 'waiting', 'timeupdate', 'ended', 'error']) pod.son.addEventListener(e, etatPod)
pod.son.addEventListener('ended', () => { pod.son.currentTime = 0 })
document.addEventListener('langue', () => { pod.son.pause(); pod.id = 0; etatPod() })   // l'autre langue est un autre son
document.addEventListener('click', (e) => { const b = e.target.closest('[data-ecouter]'); if (b) ecouter(Number(b.dataset.ecouter)) })

/* ---------- A droite de « Aujourd'hui », et de chaque jour d'avant : son dernier point, et la liste de ses points ---------- */
// Sur telephone : le nom du point seulement ; les sujets sont dans le fil et dans la liste.
const nomPoint = (p) => dit(POINTS[p.kind].fr, POINTS[p.kind].en), nomCourt = (p) => dit(POINTS[p.kind].court || POINTS[p.kind].fr, POINTS[p.kind].en)
let podOuvert = ''   // la liste ouverte le reste quand le fil se redessine
function pastille(jour) {
  const points = Object.entries(POINTS).map(([kind, c]) => ({ c, p: pod.liste.find((x) => x.kind === kind && cleJour(new Date(x.le)) === jour) })), dernier = points.map((x) => x.p).filter(Boolean).sort((a, b) => (a.le < b.le ? 1 : -1))[0]
  if (!dernier) return null
  const la = jour === cleJour(new Date()), e = document.createElement('div'); e.className = 'podj' + (dernier === pod.liste.find((p) => POINTS[p.kind]) ? ' vif' : '')   // le dernier point en vigueur attire l'oeil
  points.sort((a, b) => (a.p && b.p ? (a.p.le < b.p.le ? 1 : -1) : a.p ? -1 : b.p ? 1 : a.c.h < b.c.h ? -1 : 1))   // le plus recent en haut, ce qui arrive ensuite
  e.innerHTML = `${boutonPod(dernier, 'halo')}<button type="button" class="podj-titre" aria-expanded="false" aria-controls="podj-${jour}"><small><span>${nomPoint(dernier)} · ${dureePod(dernier[langue].seconds)}</span><i>${nomCourt(dernier)}</i></small><b>${echap(dernier[langue].title)}</b></button><i class="avance" data-avance="${dernier.id}"></i>
    <ul id="podj-${jour}" hidden>${points.map(({ c, p }) => p
    ? `<li><button type="button" class="pod-choix" data-ecouter="${p.id}"><span class="pod-rond" aria-hidden="true"></span><span><small>${c.e} ${nomPoint(p)} · ${heure(new Date(p.le))} · ${dureePod(p[langue].seconds)}</small><b>${echap(p[langue].title)}</b><em>${echap(p[langue].summary)}</em></span></button></li>`
    : la ? `<li class="attend"><small>${c.e} ${dit(c.fr, c.en)}</small> ${dit('arrive à', 'coming at')} ${c.h}</li>` : '').join('')}
    <li class="pod-pied"><a href="podcasts.html">${dit('Tous les podcasts', 'All podcasts')}</a><span>${dit('Voix générées par IA', 'AI-generated voices')}</span></li></ul>`
  if (podOuvert === 'podj-' + jour) ouvrirPod(e, true)
  return e
}
const ouvrirPod = (e, oui) => { const l = e.querySelector('ul'); if (oui) podOuvert = l.id; else if (podOuvert === l.id) podOuvert = ''; l.hidden = !oui; e.querySelector('.podj-titre').setAttribute('aria-expanded', oui) }
document.addEventListener('click', (ev) => {
  const ici = ev.target.closest('.podj'), titre = ev.target.closest('.podj-titre')
  document.querySelectorAll('.podj').forEach((e) => { if (e !== ici || ev.target.closest('.podj a')) ouvrirPod(e, false) })
  if (titre) ouvrirPod(ici, ici.querySelector('ul').hidden)
})
addEventListener('keydown', (e) => { if (e.key === 'Escape') document.querySelectorAll('.podj').forEach((x) => ouvrirPod(x, false)) })

/* ---------- La page Podcasts : le dernier point en grand, l'actu des 72 heures jour par jour, puis les podcasts a theme ---------- */
const listeSujets = (p) => { const s = sujetsDe(p); return POINTS[p.kind] && s.length ? `<ul class="sujets">${s.map((x) => `<li>${echap(x)}</li>`).join('')}</ul>` : `<p>${echap(p[langue].summary)}</p>` }
const barrePod = (p) => `<div class="carte-ecoute">${boutonPod(p, 'halo')}<div><b>${dit('Écouter', 'Listen')}</b><small>${dureePod(p[langue].seconds)}</small><i class="avance" data-avance="${p.id}"></i></div></div>`
const enTete = (k, nom, quand) => `<div class="carte-tete" style="background-image:url(img/podcast/carte-${k}.webp)"><span>${nom.replace('mi-journée', '<b>mi-journée</b>')}</span><small>${quand}</small></div>`
const pagePod = { panne: false, essai: false }
function afficherPodcasts() {
  const e = (id) => document.getElementById(id), points = pod.liste.filter((p) => POINTS[p.kind]), themes = pod.liste.filter((p) => p.kind === 'special'), une = pod.liste[0], vide = (t) => `<p class="pod-rien">${t}</p>`
  const attente = pagePod.panne ? dit('Les podcasts ne répondent pas pour l’instant. Réessaie dans une minute.', 'The podcasts are not responding right now. Please try again in a minute.') : dit('Chargement des podcasts…', 'Loading the podcasts…')
  // En grand : le dernier sorti, point d'actu ou theme.
  if (une) { const c = POINTS[une.kind], photo = photoDe(une), d = new Date(une.le)
    e('pod-une').innerHTML = `<article class="une${photo ? ' photo' : ''}" style="background-image:url(${echap(photo || `img/podcast/carte-${une.kind}.webp`)})"><div><small>${dit('Dernier sorti', 'Latest')} · ${nomJour(d)}, ${heure(d)}</small><span>${c ? dit(c.fr, c.en) : dit('Podcast à thème', 'Special podcast')}</span><h2>${echap(une[langue].title)}</h2>${listeSujets(une)}${barrePod(une)}</div></article>`
  } else e('pod-une').innerHTML = pagePod.essai && !pagePod.panne ? '' : vide(attente)
  // Jour par jour ; aujourd'hui annonce aussi ce qui arrive.
  const jours = [...new Set([cleJour(new Date()), ...points.map((p) => cleJour(new Date(p.le)))])]
  e('pod-actu').innerHTML = jours.map((j, n) => { const du = points.filter((p) => cleJour(new Date(p.le)) === j)
    if (!n && !pagePod.essai) return ''
    return `<div class="jour${n > 1 ? ' avant' : ''}"><h3>${nomJour(du.length ? new Date(du[0].le) : new Date())}</h3></div><div class="cartes">${Object.entries(POINTS).map(([k, c]) => { const p = du.find((x) => x.kind === k)
      return p ? `<article class="carte">${enTete(k, dit(c.fr, c.en), heure(new Date(p.le)))}<div class="carte-corps"><h4>${echap(p[langue].title)}</h4>${listeSujets(p)}${barrePod(p)}</div></article>`
        : n ? '' : `<article class="carte attend">${enTete(k, dit(c.fr, c.en), c.h)}<div class="carte-corps"><p>${Date.now() < Date.parse(j + 'T' + c.h) ? dit(`Il arrive à ${c.h.replace(':', 'h')}.`, `Coming at ${c.h}, Paris time.`) : dit('Pas de point à cette heure-là aujourd’hui.', 'No brief at this time today.')}</p></div></article>` }).join('')}</div>` }).join('')
  e('pod-themes').innerHTML = themes.length ? themes.map((p) => `<article class="carte theme">${photoDe(p) ? `<img src="${echap(photoDe(p))}" alt="" loading="lazy" decoding="async">` : enTete('special', dit('Le podcast', 'The podcast'), '')}<div class="carte-corps"><small>${new Date(p.le).toLocaleDateString(dit('fr-FR', 'en-GB'), { day: 'numeric', month: 'long' })}</small><h4>${echap(p[langue].title)}</h4><p>${echap(p[langue].summary)}</p>${barrePod(p)}</div></article>`).join('')
    : `<article class="carte attend theme">${enTete('special', dit('Le podcast', 'The podcast'), '')}<div class="carte-corps"><p>${pagePod.essai ? dit('Une course, un grand événement, un sujet qui fait débat : le premier podcast à thème arrive bientôt.', 'A race, a major event, a topic people argue about: the first special podcast is coming soon.') : attente}</p></div></article>`
  etatPod()
}
async function demarrerPodcasts() {
  document.addEventListener('langue', afficherPodcasts); afficherPodcasts()
  const lire = async () => {
    try { const r = await fetch(CONFIG.api + '/site-feed'); if (!r.ok) throw new Error(r.status); const avant = JSON.stringify(pod.liste); recevoirPodcasts((await r.json()).podcasts); const meme = pagePod.essai && !pagePod.panne && avant === JSON.stringify(pod.liste); pagePod.panne = false; pagePod.essai = true; if (meme) return } catch { pagePod.panne = true; pagePod.essai = true }
    afficherPodcasts()
  }
  await lire(); setInterval(() => { if (!document.hidden) lire() }, 5 * 60000)
}

function recevoirPodcasts(liste) {
  if (Array.isArray(liste)) { pod.liste = podValides(liste); memoire.ecrire('site_pod', JSON.stringify(pod.liste)) }
}

/* ---------- Dans le fil : les points du jour avec leurs sujets, et les podcasts publies a la main ---------- */
const podcastsDuFil = (r) => (r === 'tout' ? pod.liste.filter((p) => podGarde(p, 72)) : []).map((p) => ({ id: 'pod' + p.id, rubrique: 'podcast', le: p.le, pod: p }))
function lignePodcast(item) {
  const p = item.pod, s = p[langue], c = POINTS[p.kind], li = document.createElement('li'), sujets = sujetsDe(p), photo = photoDe(p)
  li.className = 'c-podcast' + (c ? '' : ' a-la-une')
  li.innerHTML = `<time datetime="${echap(p.le)}">${heure(new Date(p.le))}</time><div class="corps"><span class="rub">${nomRubrique(RUBRIQUES.podcast)}${c ? `<em> · ${dit(c.fr, c.en)}</em>` : ''}</span><h3>${c ? recapDe(c) : echap(s.title)}</h3>${c ? `<p class="chrono">${chronoDe(p)}</p>` : ''}
    ${photo ? `<figure class="media la" style="--r:.5625"><button type="button" aria-label="${dit('Agrandir la photo', 'Enlarge the photo')}"><img src="${echap(s.photo)}" alt="" loading="lazy" decoding="async"></button></figure>` : ''}${c && sujets.length ? `<ul class="sujets">${unesDe(p).map((x) => `<li>${echap(x)}</li>`).join('')}</ul>` : `<p>${echap(s.summary)}</p>`}
    <div class="lecteur">${boutonPod(p, 'halo')}<div><b>${c ? dit('Écouter le podcast', 'Listen to the podcast') : dit('Écouter la news en détail', 'Listen to the full story')}</b><small>${dureePod(s.seconds)} · ${dit('voix IA', 'AI voices')}</small><i class="avance" data-avance="${p.id}"></i></div></div></div>`
  const img = li.querySelector('img'); if (img) { img.addEventListener('load', () => img.closest('figure').style.setProperty('--r', (img.naturalHeight / img.naturalWidth).toFixed(4))); img.addEventListener('error', () => img.closest('figure').remove()); img.parentElement.addEventListener('click', () => agrandir(img)) }
  return li
}

/* ---------- Lien d'un podcast, depuis Telegram ou un reseau : index.html?ecouter=12&lang=fr ouvre sa fenetre d'ecoute ---------- */
let podDemande = Number(new URLSearchParams(location.search).get('ecouter')) || 0, podEssais = 0
const chrono = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0')
function lienPodcast() {
  if (!podDemande) return
  const p = pod.liste.find((x) => x.id === podDemande)
  // Tout juste publie : le fil l'aura dans la minute. Trop ancien : la page Podcasts.
  if (!p) { if (podEssais++ < 5) setTimeout(() => charger(true), 15000); else location.href = 'podcasts.html'; return }
  podDemande = 0; fenetrePodcast(p)
}
function fenetrePodcast(p) {
  const d = document.createElement('dialog'), { son } = pod, c = POINTS[p.kind]; d.className = 'ecoute'
  const ecrire = () => {
    const s = p[langue], sujets = sujetsDe(p), jour = new Date(p.le).toLocaleDateString(langue === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long' })
    d.setAttribute('aria-label', s.title)
    d.innerHTML = `<button type="button" class="ecoute-x" aria-label="${dit('Fermer', 'Close')}">✕</button><p class="ecoute-quoi">${c ? c.e + ' ' + dit(c.fr, c.en) : '🎙️ Podcast'} · ${jour}</p><h2>${echap(s.title)}</h2>
      ${boutonPod(p, 'halo')}<div class="ecoute-barre"><small data-ici>0:00</small><input type="range" min="0" max="${Math.round(s.seconds)}" value="0" step="1" aria-label="${dit('Avancer ou reculer', 'Seek')}"><small>${chrono(s.seconds)}</small></div>
      ${c && sujets.length ? `<ul class="sujets">${sujets.map((x) => `<li>${echap(x)}</li>`).join('')}</ul>` : `<p>${echap(s.summary)}</p>`}<small class="ecoute-pied">Le Coq Français · ${dit('voix générées par IA', 'AI-generated voices')}</small>`
    etatPod()
  }
  const suivre = () => { const r = d.querySelector('input'), ici = pod.id === p.id ? son.currentTime : 0; if (document.activeElement !== r || !r.dataset.tenu) r.value = ici; d.querySelector('[data-ici]').textContent = chrono(ici); r.style.setProperty('--p', r.max > 0 ? r.value / r.max : 0) }
  d.addEventListener('input', (e) => { e.target.dataset.tenu = 1; e.target.style.setProperty('--p', e.target.value / e.target.max) })
  d.addEventListener('change', (e) => { delete e.target.dataset.tenu; const ou = Number(e.target.value); if (pod.id !== p.id) ecouter(p.id); const aller = () => { son.currentTime = ou }; son.readyState ? aller() : son.addEventListener('loadedmetadata', aller, { once: true }) })
  d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('.ecoute-x')) d.close() })
  son.addEventListener('timeupdate', suivre); document.addEventListener('langue', ecrire)
  // La fenetre se ferme, le son continue : le bouton du fil le garde en main. L'adresse redevient celle du site.
  d.addEventListener('close', () => { son.removeEventListener('timeupdate', suivre); document.removeEventListener('langue', ecrire); d.remove(); const u = new URL(location.href); u.searchParams.delete('ecouter'); u.searchParams.delete('lang'); history.replaceState(null, '', u) })
  ecrire(); document.body.append(d); d.showModal(); d.querySelector('.pod-jouer').focus()
  ecouter(p.id)   // la plupart des navigateurs attendent un appui : le gros bouton est la pour ca
}
