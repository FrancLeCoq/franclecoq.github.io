// ================================================================
//  Podcasts : le dernier point du jour a droite de « Aujourd'hui », sa liste (matin, midi, soir),
//  et ceux du fil. Un seul lecteur pour toute la page : il continue quand le fil se redessine.
//  Les voix sont generees par IA, et le site le dit.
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

/* ---------- A droite de « Aujourd'hui » : le dernier point, et la liste des trois ---------- */
const podJour = document.createElement('div'); podJour.className = 'podj'
// Le dernier episode de chaque point, sur 24 heures.
const pointsDuJour = () => Object.entries(POINTS).map(([kind, c]) => ({ kind, c, p: pod.liste.find((x) => x.kind === kind && Date.parse(x.le) > Date.now() - 86400000) }))
function dessinerPodJour() {
  const points = pointsDuJour(), dernier = points.map((x) => x.p).filter(Boolean).sort((a, b) => (a.le < b.le ? 1 : -1))[0], ouvert = podJour.querySelector('ul') && !podJour.querySelector('ul').hidden
  podJour.hidden = !dernier; if (!dernier) { podJour.replaceChildren(); return }
  const nom = (p) => dit(POINTS[p.kind].fr, POINTS[p.kind].en), hier = (p) => cleJour(new Date(p.le)) === cleJour(new Date()) ? '' : dit(' · hier', ' · yesterday')
  podJour.innerHTML = `${boutonPod(dernier, 'halo')}<button type="button" class="podj-titre" aria-expanded="${!!ouvert}" aria-controls="podj-liste"><small>${nom(dernier)}${hier(dernier)} · ${dureePod(dernier[langue].seconds)}</small><b>${echap(dernier[langue].title)}</b></button><i class="avance" data-avance="${dernier.id}"></i>
    <ul id="podj-liste" ${ouvert ? '' : 'hidden'}>${points.map(({ c, p }) => p
    ? `<li><button type="button" class="pod-choix" data-ecouter="${p.id}"><span class="pod-rond" aria-hidden="true"></span><span><small>${c.e} ${nom(p)} · ${c.h}${hier(p)} · ${dureePod(p[langue].seconds)}</small><b>${echap(p[langue].title)}</b><em>${echap(p[langue].summary)}</em></span></button></li>`
    : `<li class="attend"><small>${c.e} ${dit(c.fr, c.en)}</small> ${dit('arrive à', 'coming at')} ${c.h}</li>`).join('')}
    <li class="pod-pied"><a href="#podcast">${dit('Tous les podcasts', 'All podcasts')}</a><span>${dit('Voix générées par IA', 'AI-generated voices')}</span></li></ul>`
  etatPod()
}
const ouvrirPodJour = (oui) => { const l = podJour.querySelector('ul'), b = podJour.querySelector('.podj-titre'); if (l) { l.hidden = !oui; b.setAttribute('aria-expanded', oui) } }
podJour.addEventListener('click', (e) => { if (e.target.closest('.podj-titre')) ouvrirPodJour(podJour.querySelector('ul').hidden); else if (e.target.closest('a')) ouvrirPodJour(false) })
document.addEventListener('click', (e) => { if (!e.target.closest('.podj')) ouvrirPodJour(false) })
addEventListener('keydown', (e) => { if (e.key === 'Escape') ouvrirPodJour(false) })

function recevoirPodcasts(liste) {
  if (!Array.isArray(liste)) return
  const neufs = podValides(liste), change = neufs.map((p) => p.id).join() !== pod.liste.map((p) => p.id).join()
  pod.liste = neufs; memoire.ecrire('site_pod', JSON.stringify(neufs))
  if (change) dessinerPodJour()
}

/* ---------- Dans le fil : les podcasts publies a la main ; dans la rubrique : tous ---------- */
const podcastsDuFil = (r) => pod.liste.filter((p) => r === 'podcast' || (r === 'tout' && p.kind === 'special')).map((p) => ({ id: 'pod' + p.id, rubrique: 'podcast', le: p.le, pod: p }))
function lignePodcast(item) {
  const p = item.pod, s = p[langue], c = POINTS[p.kind], li = document.createElement('li'), photo = /^https:\/\//.test(s.photo || '') && s.photo.startsWith(SON_SUR)
  li.className = 'c-podcast' + (c ? '' : ' a-la-une')
  li.innerHTML = `<time datetime="${echap(p.le)}">${heure(new Date(p.le))}</time><div class="corps"><span class="rub">${nomRubrique(RUBRIQUES.podcast)}${c ? `<em> · ${dit(c.fr, c.en)}</em>` : ''}</span><h3>${echap(s.title)}</h3>
    ${photo ? `<figure class="media la" style="--r:.5625"><button type="button" aria-label="${dit('Agrandir la photo', 'Enlarge the photo')}"><img src="${echap(s.photo)}" alt="" loading="lazy" decoding="async"></button></figure>` : ''}<p>${echap(s.summary)}</p>
    <div class="lecteur">${boutonPod(p, 'halo')}<div><b>${c ? dit('Écouter le podcast', 'Listen to the podcast') : dit('Écouter la news en détail', 'Listen to the full story')}</b><small>${dureePod(s.seconds)} · ${dit('voix IA', 'AI voices')}</small><i class="avance" data-avance="${p.id}"></i></div></div></div>`
  const img = li.querySelector('img'); if (img) { img.addEventListener('load', () => img.closest('figure').style.setProperty('--r', (img.naturalHeight / img.naturalWidth).toFixed(4))); img.addEventListener('error', () => img.closest('figure').remove()); img.parentElement.addEventListener('click', () => agrandir(img)) }
  return li
}
