// ================================================================
//  Podcasts : a droite de chaque jour, son dernier point et la liste (matin, midi, soir) ; et ceux du fil. Un seul lecteur pour toute la page : il continue quand le fil se redessine.
//  Les voix sont generees par IA, et le site le dit. ?ecouter=ID dans l'adresse ouvre la fenetre d'ecoute d'un podcast.
// ================================================================
const POINTS = {
  morning: { e: '🌅', h: '08:00', fr: 'Point du matin', en: 'Morning brief' },
  midday: { e: '☀️', h: '12:00', fr: 'Point de midi', en: 'Midday brief' },
  evening: { e: '🌙', h: '18:30', fr: 'Point du soir', en: 'Evening brief' },
}
const pod = { liste: [], son: new Audio(), id: 0, langue: '' }
const SON_SUR = CONFIG.api.replace(/\/functions\/v1$/, '/storage/v1/object/public/podcasts/')
const podValides = (l) => (Array.isArray(l) ? l : []).filter((p) => Number.isInteger(p.id) && (POINTS[p.kind] || p.kind === 'special') && ['fr', 'en'].every((x) => p[x]?.title && String(p[x].audio).startsWith(SON_SUR)) && recent(p))
pod.liste = podValides(memoire.json('site_pod'))
pod.son.preload = 'none'
const echap = (s) => String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const dureePod = (s) => Math.floor(s / 60) + ' min' + (s % 60 ? ' ' + String(Math.round(s % 60)).padStart(2, '0') : '')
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
const nomPoint = (p) => dit(POINTS[p.kind].fr, POINTS[p.kind].en)
let podOuvert = ''   // la liste ouverte le reste quand le fil se redessine
function pastille(jour) {
  const points = Object.entries(POINTS).map(([kind, c]) => ({ c, p: pod.liste.find((x) => x.kind === kind && cleJour(new Date(x.le)) === jour) })), dernier = points.map((x) => x.p).filter(Boolean).sort((a, b) => (a.le < b.le ? 1 : -1))[0]
  if (!dernier) return null
  const la = jour === cleJour(new Date()), e = document.createElement('div'); e.className = 'podj'
  e.innerHTML = `${boutonPod(dernier, 'halo')}<button type="button" class="podj-titre" aria-expanded="false" aria-controls="podj-${jour}"><small>${nomPoint(dernier)}<span> · ${dureePod(dernier[langue].seconds)}</span></small><b>${echap(dernier[langue].title)}</b></button><i class="avance" data-avance="${dernier.id}"></i>
    <ul id="podj-${jour}" hidden>${points.map(({ c, p }) => p
    ? `<li><button type="button" class="pod-choix" data-ecouter="${p.id}"><span class="pod-rond" aria-hidden="true"></span><span><small>${c.e} ${nomPoint(p)} · ${c.h} · ${dureePod(p[langue].seconds)}</small><b>${echap(p[langue].title)}</b><em>${echap(p[langue].summary)}</em></span></button></li>`
    : la ? `<li class="attend"><small>${c.e} ${dit(c.fr, c.en)}</small> ${dit('arrive à', 'coming at')} ${c.h}</li>` : '').join('')}
    <li class="pod-pied"><a href="#podcast">${dit('Tous les podcasts', 'All podcasts')}</a><span>${dit('Voix générées par IA', 'AI-generated voices')}</span></li></ul>`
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

function recevoirPodcasts(liste) {
  if (Array.isArray(liste)) { pod.liste = podValides(liste); memoire.ecrire('site_pod', JSON.stringify(pod.liste)) }
}

/* ---------- Dans le fil et dans la rubrique : les points du jour avec leurs sujets, et les podcasts publies a la main ---------- */
const podcastsDuFil = (r) => (r === 'podcast' || r === 'tout' ? pod.liste : []).map((p) => ({ id: 'pod' + p.id, rubrique: 'podcast', le: p.le, pod: p }))
function lignePodcast(item) {
  const p = item.pod, s = p[langue], c = POINTS[p.kind], li = document.createElement('li'), sujets = (Array.isArray(s.topics) ? s.topics : []).slice(0, 6), photo = /^https:\/\//.test(s.photo || '') && s.photo.startsWith(SON_SUR)
  li.className = 'c-podcast' + (c ? '' : ' a-la-une')
  li.innerHTML = `<time datetime="${echap(p.le)}">${heure(new Date(p.le))}</time><div class="corps"><span class="rub">${nomRubrique(RUBRIQUES.podcast)}${c ? `<em> · ${dit(c.fr, c.en)}</em>` : ''}</span><h3>${echap(s.title)}</h3>
    ${photo ? `<figure class="media la" style="--r:.5625"><button type="button" aria-label="${dit('Agrandir la photo', 'Enlarge the photo')}"><img src="${echap(s.photo)}" alt="" loading="lazy" decoding="async"></button></figure>` : ''}${c && sujets.length ? `<ul class="sujets">${sujets.map((x) => `<li>${echap(x)}</li>`).join('')}</ul>` : `<p>${echap(s.summary)}</p>`}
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
  // Tout juste publie : le fil l'aura dans la minute. Trop ancien : la rubrique Podcast.
  if (!p) { if (podEssais++ < 5) setTimeout(() => charger(true), 15000); else podDemande = 0; if (podEssais === 1) location.hash = 'podcast'; return }
  podDemande = 0; fenetrePodcast(p)
}
function fenetrePodcast(p) {
  const d = document.createElement('dialog'), { son } = pod, c = POINTS[p.kind]; d.className = 'ecoute'
  const ecrire = () => {
    const s = p[langue], sujets = (Array.isArray(s.topics) ? s.topics : []).slice(0, 6), jour = new Date(p.le).toLocaleDateString(langue === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long' })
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
