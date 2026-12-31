// ================================================================
//  Pages « Jeux », « un jeu » et « Portefeuille ».
// ================================================================
const vignette = (j) => `<img src="${visuel(`img/jeux/${j.slug}.webp`)}" alt="" width="420" height="525" loading="lazy">`
const nomJeu = (j) => t(echapper(j.fr.nom), echapper(j.en.nom))

/* ---------- Grille des jeux ---------- */
function demarrerJeux() {
  document.getElementById('grille').innerHTML = JEUX.map((j, i) => `<li class="j-${j.slug}"><a href="jeu.html?j=${j.slug}"><img src="${visuel(`img/jeux/${j.slug}-carte.webp`)}" alt="" width="${i ? 640 : 1290}" height="${i ? 640 : 627}"${i > 4 ? ' loading="lazy"' : ''}><span class="n">${nomJeu(j)}</span><span class="g">${t(GENRES[j.genre].fr, GENRES[j.genre].en)}</span></a></li>`).join('')
}

/* ---------- Un jeu ---------- */
function demarrerJeu() {
  const jeu = JEUX.find((j) => j.slug === new URLSearchParams(location.search).get('j'))
  if (!jeu) return location.replace('jeux.html')
  const id = (x) => document.getElementById(x), url = lienJeu(jeu)
  const titre = document.querySelector('title')
  titre.dataset.fr = `${jeu.fr.nom} : jeu gratuit en ligne | Le Coq Français`; titre.dataset.en = `${jeu.en.nom}: free online game | Le Coq Français`
  const resume = document.querySelector('meta[name=description]')
  resume.dataset.fr = `${jeu.fr.accroche} Jeu gratuit dans le navigateur, sans inscription.`; resume.dataset.en = `${jeu.en.accroche} Free browser game, no sign-up.`; appliquerLangue()

  id('jeu').classList.toggle('large', !!jeu.paysage)
  id('nom').innerHTML = nomJeu(jeu)
  id('accroche').innerHTML = t(echapper(jeu.fr.accroche), echapper(jeu.en.accroche))
  // Dix secondes de vraie partie en boucle derriere le bouton Jouer ; image fixe si l'internaute economise ses donnees ou ses yeux.
  // Films et vues suivent la langue du site, meme changee en cours de route.
  const calme = matchMedia('(prefers-reduced-motion:reduce)').matches || navigator.connection?.saveData, film = (v, nom, seul) => {
    let vu = false
    const mettre = () => { v.poster = visuel(`img/jeux/${nom}-1.webp`); v.src = visuel(`video/${nom}.mp4`) }, tourner = () => { vu && !cadre ? v.play().catch(() => {}) : v.pause() }
    v.muted = true; mettre()
    document.addEventListener('langue', () => { mettre(); if (!calme) tourner() })
    if (calme) { v.controls = seul; return }
    new IntersectionObserver(([e]) => { vu = e.isIntersecting; tourner() }, { threshold: .25 }).observe(v)
  }
  let cadre = null
  film(id('fond'), jeu.slug, false)
  const vue = (n) => `<button type="button"><img src="${visuel(`img/jeux/${jeu.slug}-${n}.webp`)}" alt="${echapper(jeu[langue].nom)} ${n}" width="${jeu.paysage ? 960 : 645}" height="${jeu.paysage ? 540 : 1200}" loading="lazy"></button>`
  id('photos').innerHTML = (jeu.film ? `<figure><video muted loop playsinline preload="none"></video><figcaption>${t(jeu.film.fr, jeu.film.en)}</figcaption></figure>` : '') + [1, 2, 3].map(vue).join('')
  if (jeu.film) film(id('photos').querySelector('video'), jeu.film.nom, true)
  const loupe = id('loupe')
  id('photos').addEventListener('click', (e) => { const i = e.target.closest('button')?.firstChild; if (i) { loupe.firstChild.src = i.src; loupe.firstChild.alt = i.alt; loupe.showModal() } })
  loupe.addEventListener('click', () => loupe.close())
  id('tg').href = CONFIG.bot + '/' + jeu.tg
  id('onglet').href = url
  id('gratuit').innerHTML = t(echapper(jeu.fr.gratuit), echapper(jeu.en.gratuit))
  id('holder').innerHTML = t(echapper(jeu.fr.holder), echapper(jeu.en.holder))
  const sections = (l) => jeu[l].sections.map((s) => `<h2>${echapper(s.t)}</h2><ul class="regles">${s.l.map((x) => `<li>${echapper(x)}</li>`).join('')}</ul>`).join('')
  id('regles').innerHTML = `<div lang="fr" class="stack">${sections('fr')}</div><div lang="en" class="stack">${sections('en')}</div>`
  const debloquer = () => { id('debloquer').hidden = !!portefeuille.etat()?.holder; id('debloque').hidden = !portefeuille.etat()?.holder }
  document.addEventListener('portefeuille', debloquer); debloquer()

  // Les suivants dans la liste, en boucle.
  const i = JEUX.indexOf(jeu)
  id('autres').innerHTML = Array.from({ length: 8 }, (_, k) => JEUX[(i + k + 1) % JEUX.length]).map((j) => `<a href="jeu.html?j=${j.slug}">${vignette(j)}${nomJeu(j)}</a>`).join('')

  for (const b of ['jouer', 'onglet', 'tg']) id(b).addEventListener('click', () => compteur.dire({ joue: jeu.slug }))
  id('jouer').addEventListener('click', () => {
    preparerJeux()
    // Sur telephone, le jeu prend tout l'ecran ; le bouton retour ramene ici.
    if (surTelephone()) { location.href = url; return }
    if (typeof Coq !== 'undefined') Coq.pause(true)
    cadre = document.createElement('iframe')
    cadre.src = url; cadre.title = jeu[langue].nom; cadre.allow = 'fullscreen; autoplay; clipboard-write'
    id('jeu').classList.add('en-jeu')   // les boutons ne clignotent plus a cote de la partie
    id('scene').replaceChildren(cadre); id('scene').scrollIntoView({ block: 'center' }); id('plein').hidden = !document.fullscreenEnabled
    cadre.addEventListener('load', () => cadre.contentWindow.focus())
  })
  id('plein').addEventListener('click', () => id('scene').requestFullscreen().then(() => cadre?.contentWindow.focus()).catch(() => {}))

  // Dans un cadre, les boutons « Telegram » du jeu envoient un message au lieu d'ouvrir un lien.
  addEventListener('message', (e) => {
    if (!cadre || e.source !== cadre.contentWindow || e.origin !== new URL(url, location.href).origin) return
    let m; try { m = typeof e.data === 'string' ? JSON.parse(e.data) : e.data } catch { return }
    if (m?.eventType === 'web_app_open_tg_link' && /^\//.test(m.eventData?.path_full || '')) {
      if (/^\/FrancisLeCoqBot\/wallet/i.test(m.eventData.path_full)) location.href = 'wallet.html'
      else open('https://t.me' + m.eventData.path_full, '_blank', 'noopener')
    } else if (m?.eventType === 'web_app_open_link' && /^https:\/\//.test(m.eventData?.url || '')) open(m.eventData.url, '_blank', 'noopener')
  })
}

/* ---------- Page $FRANC ---------- */
function demarrerFranc() {
  document.querySelectorAll('[data-chaine]').forEach((o) => {
    const c = CONFIG[o.dataset.chaine]
    o.querySelector('code').textContent = c.contrat
    o.querySelector('a.btn').href = c.acheter
    const b = o.querySelector('.ca button')
    b.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(c.contrat); b.innerHTML = t('Copié', 'Copied') } catch { getSelection().selectAllChildren(o.querySelector('code')); b.innerHTML = t('Sélectionné', 'Selected') }
      setTimeout(() => { b.innerHTML = t('Copier', 'Copy') }, 2000)
    })
  })
  montrerCours()
  document.getElementById('compare').innerHTML = JEUX.map((j) => `<tr><th scope="row"><a href="jeu.html?j=${j.slug}">${nomJeu(j)}</a></th><td>${t(echapper(j.fr.gratuit), echapper(j.en.gratuit))}</td><td>${t(echapper(j.fr.holder), echapper(j.en.holder))}</td></tr>`).join('')
}

/* ---------- Graphiques du cours : un par blockchain, meme periode, une seule courbe chacun ---------- */
const JETONS = 1e9   // market cap : prix d'un $FRANC x 1 milliard de jetons, comme sur pump.fun et Blum
// Les courbes demarrent le 29 decembre 2026 (avant, trop peu de releves), puis glissent sur une semaine.
const DEBUT_COURS = new Date(2026, 11, 29) / 1000
async function montrerCours() {
  const zone = document.getElementById('cours'), cours = await lireCours()
  const chaines = [['solana', 'Solana'], ['ton', 'TON']].filter(([c]) => cours?.[c]?.price)
  if (!chaines.length) return
  // Une periode plus longue n'est proposee que si elle montre plus que la precedente.
  const PERIODES = [[7, '7 jours', '7 days'], [30, '30 jours', '30 days'], [0, 'Tout', 'All']].filter((_, i, l) => !i || Date.now() / 1000 - DEBUT_COURS > l[i - 1][0] * 86400)
  let jours = 7
  zone.hidden = false
  zone.innerHTML = `<div class="cours-tete"><h3>${t('Le market cap du $FRANC', '$FRANC market cap')}</h3>
    <div class="choix" role="group" data-label-fr="Période" data-label-en="Period"${PERIODES.length > 1 ? '' : ' hidden'}>${PERIODES.map(([n, fr, en]) => `<button type="button" class="puce" data-n="${n}">${t(fr, en)}</button>`).join('')}</div></div>
    <div class="duo">${chaines.map(([c, nom]) => `<figure class="graphe" data-c="${c}"><figcaption><b>${nom}</b><span class="prix"></span><span class="ecart muted"></span></figcaption><div class="trace" tabindex="0" role="img"></div><details><summary>${t('Voir les chiffres', 'Show the figures')}</summary><div class="liste"></div></details></figure>`).join('')}</div>
    <p class="small muted">${t('En dollars, relevé chaque heure : le prix d’un $FRANC multiplié par un milliard de jetons, comme sur pump.fun et Blum. Un cours passé ne dit rien du cours à venir.', 'In US dollars, updated every hour: the price of one $FRANC times one billion tokens, as on pump.fun and Blum. Past prices say nothing about future prices.')}</p>`
  const tracer = () => {
    zone.querySelectorAll('.choix button').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.n === jours)))
    zone.querySelectorAll('.graphe').forEach((f) => dessinerCours(f, cours[f.dataset.c], jours))
  }
  zone.querySelectorAll('.choix button').forEach((b) => b.addEventListener('click', () => { jours = +b.dataset.n; tracer() }))
  document.addEventListener('langue', tracer)
  let large = 0
  new ResizeObserver(() => { if (zone.offsetWidth !== large) { large = zone.offsetWidth; tracer() } }).observe(zone)
  appliquerLangue()
}
function dessinerCours(fig, { price, at, live, points }, jours) {
  const quand = (s, o) => new Date(s * 1000).toLocaleString(dit('fr-FR', 'en-GB'), o), JOUR = { day: 'numeric', month: 'short' }
  const depuis = Math.max(DEBUT_COURS, jours ? Date.now() / 1000 - jours * 86400 : 0)
  const pts = points.filter((p) => p[0] >= depuis).map(([s, p]) => [s, p * JETONS]), dernier = pts[pts.length - 1]
  const ecart = fig.querySelector('.ecart'), trace = fig.querySelector('.trace'), nom = fig.querySelector('b').textContent
  fig.querySelector('.prix').textContent = capital(price * JETONS)
  const pct = pts.length > 1 ? (dernier[1] / pts[0][1] - 1) * 100 : null
  ecart.textContent = !live ? dit('dernier cours connu, le ', 'last known price, ') + quand(at, { day: 'numeric', month: 'long' })
    : pct === null ? '' : `${pct > .05 ? '▲ +' : pct < -.05 ? '▼ ' : ''}${nombre(pct, { maximumFractionDigits: 1 })} % ${dit('depuis le ', 'since ')}${quand(pts[0][0], JOUR)}`
  fig.querySelector('details').hidden = pts.length < 2
  trace.tabIndex = pts.length < 2 ? -1 : 0
  if (pts.length < 2) {
    trace.removeAttribute('role'); trace.onpointermove = trace.onkeydown = null
    trace.innerHTML = `<p class="muted">${points.length > pts.length ? t('Pas assez de relevés sur cette période.', 'Not enough readings over this period.') : t('La courbe se dessine au fil des relevés, un par heure.', 'The curve builds up with each hourly reading.')}</p>`
    return
  }
  trace.setAttribute('role', 'img')
  trace.setAttribute('aria-label', dit(`Market cap du $FRANC sur ${nom}, du ${quand(pts[0][0], JOUR)} au ${quand(dernier[0], JOUR)} : de ${capital(pts[0][1])} à ${capital(dernier[1])}.`, `$FRANC market cap on ${nom}, ${quand(pts[0][0], JOUR)} to ${quand(dernier[0], JOUR)}: from ${capital(pts[0][1])} to ${capital(dernier[1])}.`))

  // Echelle verticale : trois ou quatre graduations rondes qui encadrent la courbe.
  const valeurs = pts.map((p) => p[1]), min = Math.min(...valeurs), max = Math.max(...valeurs), ampleur = max - min || max * .2
  const brut = ampleur / 3, dix = 10 ** Math.floor(Math.log10(brut)), pas = dix * [1, 2, 2.5, 5, 10].find((k) => k * dix >= brut * .999)
  const bas = Math.max(0, Math.floor((max === min ? min - ampleur / 2 : min) / pas) * pas), haut = Math.max(bas + pas, Math.ceil(max / pas - 1e-9) * pas), dec = Math.max(0, Math.min(6, -Math.floor(Math.log10(pas)) + (/^2\.?5/.test(String(pas / dix)) ? 1 : 0)))
  const marques = []; for (let v = bas; v <= haut + pas / 2; v += pas) marques.push(v)
  // Graduations en milliers des que la courbe depasse 1 000 $.
  const mille = haut >= 1000, chiffres = mille ? Math.min(6, Math.max(0, ...marques.map((v) => (String(+(v / 1000).toFixed(6)).split('.')[1] || '').length))) : dec
  const ecrire = (v) => { const n = nombre(mille ? v / 1000 : v, { minimumFractionDigits: chiffres, maximumFractionDigits: chiffres }); return dit(n + '\u00a0' + (mille ? 'k$' : '$'), '$' + n + (mille ? 'K' : '')) }
  const L = trace.clientWidth || 300, H = 190, g = Math.max(...marques.map((v) => ecrire(v).length)) * 7 + 10, d = 8, h = 10, b = 26
  const t0 = pts[0][0], t1 = dernier[0], X = (s) => g + (L - g - d) * (s - t0) / (t1 - t0), Y = (v) => H - b - (H - b - h) * (v - bas) / (haut - bas)
  const court = t1 - t0 < 2 * 86400, date = (s) => quand(s, court ? { ...JOUR, hour: '2-digit', minute: '2-digit' } : t1 - t0 > 300 * 86400 ? { month: 'short', year: '2-digit' } : JOUR)
  trace.innerHTML = `<svg viewBox="0 0 ${L} ${H}" aria-hidden="true">
    ${marques.map((v) => `<path class="regle" d="M${g} ${Y(v).toFixed(1)}H${L - d}"/><text x="${g - 8}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end">${ecrire(v)}</text>`).join('')}
    ${[[t0, 'start'], ...(L > 260 && !court ? [[(t0 + t1) / 2, 'middle']] : []), [t1, 'end']].map(([s, a]) => `<text x="${X(s).toFixed(1)}" y="${H - 6}" text-anchor="${a}">${date(s)}</text>`).join('')}
    <path class="ligne" d="M${pts.map(([s, v]) => X(s).toFixed(1) + ' ' + Y(v).toFixed(1)).join('L')}"/>
    <path class="viseur" hidden/><circle class="point" r="5" cx="${X(t1).toFixed(1)}" cy="${Y(dernier[1]).toFixed(1)}"/></svg><div class="bulle-cours" hidden><b></b><span></span></div>`
  const viseur = trace.querySelector('.viseur'), point = trace.querySelector('.point'), bulle = trace.querySelector('.bulle-cours')
  let vu = pts.length - 1
  const viser = (i) => {
    vu = Math.max(0, Math.min(pts.length - 1, i))
    const [s, v] = pts[vu], x = X(s)
    viseur.removeAttribute('hidden'); viseur.setAttribute('d', `M${x} ${h}V${H - b}`)
    point.setAttribute('cx', x); point.setAttribute('cy', Y(v))
    bulle.hidden = false
    bulle.firstChild.textContent = capital(v); bulle.lastChild.textContent = quand(s, { ...JOUR, hour: '2-digit', minute: '2-digit' })
    bulle.style.transform = `translate(${Math.max(0, Math.min(L - bulle.offsetWidth, x - bulle.offsetWidth / 2))}px,${Y(v) > 76 ? Y(v) - 66 : Y(v) + 14}px)`
  }
  const lacher = () => { viseur.setAttribute('hidden', ''); bulle.hidden = true; vu = pts.length - 1; point.setAttribute('cx', X(t1)); point.setAttribute('cy', Y(dernier[1])) }
  const proche = (s) => pts.reduce((m, p, i) => Math.abs(p[0] - s) < Math.abs(pts[m][0] - s) ? i : m, 0)
  trace.onpointermove = trace.onpointerdown = (e) => viser(proche(t0 + (e.clientX - trace.getBoundingClientRect().left - g) / (L - g - d) * (t1 - t0)))
  trace.onpointerleave = trace.onblur = lacher
  trace.onkeydown = (e) => { const k = { ArrowLeft: -1, ArrowRight: 1, Home: -1e9, End: 1e9 }[e.key]; if (k) { e.preventDefault(); viser(vu + k) } }

  // Les memes chiffres en tableau : le dernier releve de chaque jour.
  const parJour = new Map(pts.map(([s, v]) => [new Date(s * 1000).toDateString(), [s, v]]))
  fig.querySelector('.liste').innerHTML = `<table><tbody>${[...parJour.values()].reverse().map(([s, v]) => `<tr><td>${quand(s, { day: 'numeric', month: 'long', year: 'numeric' })}</td><td>${echapper(capital(v))}</td></tr>`).join('')}</tbody></table>`
}

/* ---------- Portefeuille ---------- */
/* ---------- Wallets Solana ---------- */
const script = (src) => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ko; document.head.append(s) })

// Liens officiels qui ouvrent une page dans le navigateur du wallet, sur telephone.
const APPLIS = { phantom: { nom: 'Phantom', lien: 'https://phantom.app/ul/browse/' }, solflare: { nom: 'Solflare', lien: 'https://solflare.com/ul/v1/browse/' } }
const ouvrirDans = (app, page) => `${APPLIS[app].lien}${encodeURIComponent(page)}?ref=${encodeURIComponent(location.origin)}`

// Wallets de ce navigateur. Les extensions s'annoncent toutes seules (norme Wallet Standard) ;
// on ne lit que l'adresse publique, sans demander de signature.
function walletsSolana(change) {
  const trouves = new Map()
  const ajouter = (nom, icone, connecter) => { if (!trouves.has(nom)) { trouves.set(nom, { icone, connecter }); change(trouves) } }
  const norme = Object.freeze({ register: (...liste) => {
    for (const w of liste) {
      const c = w?.features?.['standard:connect']
      if (c && w.chains?.some((x) => String(x).startsWith('solana:'))) ajouter(String(w.name), w.icon, async () => { const r = await c.connect(); return (r?.accounts || w.accounts)[0]?.address })
    }
    return () => {}
  } })
  const direct = (p) => async () => { const r = await p.connect(); return (r?.publicKey || p.publicKey)?.toString() }
  addEventListener('wallet-standard:register-wallet', (e) => { try { e.detail(norme) } catch { /* extension mal faite */ } })
  dispatchEvent(new CustomEvent('wallet-standard:app-ready', { detail: norme }))
  // Versions plus anciennes, qui ne s'annoncent pas.
  setTimeout(() => {
    if (window.phantom?.solana) ajouter('Phantom', null, direct(window.phantom.solana))
    if (window.solflare?.isSolflare) ajouter('Solflare', null, direct(window.solflare))
  }, 400)
  change(trouves)
}
function boutonsSolana(zone, trouves, texte, choisir, annuler) {
  zone.replaceChildren()
  for (const [nom, w] of trouves) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'
    b.innerHTML = `<span>${texte(nom)}</span>`
    if (/^data:image\//.test(w.icone || '')) { const im = new Image(24, 24); im.src = w.icone; im.alt = ''; b.prepend(im) }
    b.addEventListener('click', async () => {
      let a; try { a = await w.connecter() } catch { return annuler() }
      if (a) choisir(String(a)); else annuler()
    })
    zone.append(b)
  }
}

// Canal en direct entre le PC et le telephone, le temps d'un QR code (Supabase Realtime).
// Le message passe d'un appareil a l'autre sans etre enregistre. Seul le code du QR code y donne acces.
function canal(code, recu, pret) {
  const sujet = 'realtime:pc-' + code
  let ws, n, coeur, fini = false
  const envoyer = (topic, event, payload) => { if (ws.readyState === 1) ws.send(JSON.stringify({ topic, event, payload, ref: String(++n), join_ref: '1' })) }
  const ouvrir = () => {
    n = 0; ws = new WebSocket(`${CONFIG.direct.adresse}?apikey=${CONFIG.direct.cle}&vsn=1.0.0`)
    ws.onopen = () => {
      envoyer(sujet, 'phx_join', { config: { broadcast: { ack: false, self: false }, presence: { key: '' }, postgres_changes: [], private: false } })
      coeur = setInterval(() => envoyer('phoenix', 'heartbeat', {}), 25000)
    }
    ws.onmessage = (e) => {
      const m = JSON.parse(e.data)
      if (m.topic !== sujet) return
      if (m.event === 'phx_reply' && m.ref === '1' && m.payload.status === 'ok') pret?.()
      if (m.event === 'broadcast') recu(m.payload.event, m.payload.payload)
    }
    ws.onclose = () => { clearInterval(coeur); if (!fini) setTimeout(() => { if (!fini) ouvrir() }, 2000) }
  }
  ouvrir()
  return { dire: (event, payload) => envoyer(sujet, 'broadcast', { type: 'broadcast', event, payload }), fermer() { fini = true; ws.close() } }
}

/* ---------- relier.html : ouverte par le QR code, dans le wallet du telephone ---------- */
function demarrerRelier() {
  const id = (x) => document.getElementById(x), code = new URLSearchParams(location.search).get('pc') || ''
  const dire = (html, erreur) => { id('msg').innerHTML = html || ''; id('msg').classList.toggle('err', !!erreur) }
  appliquerLangue()
  if (!/^[0-9a-f]{32}$/.test(code)) { id('choix').hidden = true; return dire(t('Ce QR code est incomplet. Affiche-en un nouveau sur ton PC.', 'This QR code is incomplete. Show a new one on your computer.'), true) }

  let pc = null, attente, adresse = ''
  const donner = () => { if (adresse) pc.dire('adresse', { adresse }) }
  function envoyer(a) {
    adresse = a; dire(t('Envoi à ton PC…', 'Sending to your computer…'))
    if (pc) donner(); else pc = canal(code, reponse, donner)
    clearTimeout(attente)
    attente = setTimeout(() => dire(t('Ton PC ne répond pas. Vérifie qu’il affiche encore le QR code, puis réessaie.', 'Your computer is not responding. Check that it still shows the QR code, then try again.'), true), 20000)
  }
  function reponse(nom, r) {
    if (nom !== 'resultat' || !adresse) return
    clearTimeout(attente)
    if (r?.erreur) return dire(t('La blockchain ne répond pas pour l’instant. Réessaie dans quelques minutes.', 'The blockchain is not responding right now. Try again in a few minutes.'), true)
    pc.fermer(); id('choix').hidden = true
    dire(r?.holder ? t('C’est fait ! Les 17 jeux sont débloqués sur ton PC. Tu peux fermer cette page.', 'Done! All 17 games are unlocked on your computer. You can close this page.')
      : t('Ton wallet est relié à ton PC, mais il ne contient pas encore de $FRANC.', 'Your wallet is linked to your computer, but it holds no $FRANC yet.'))
  }
  walletsSolana((trouves) => {
    boutonsSolana(id('solana'), trouves, (nom) => t('Connecter ' + echapper(nom), 'Connect ' + echapper(nom)), envoyer, () => dire(t('Connexion annulée.', 'Connection cancelled.'), true))
    if (trouves.size) id('ailleurs').hidden = true
  })
  // Un wallet peut mettre un instant a se presenter : on n'annonce son absence qu'ensuite.
  setTimeout(() => { id('ailleurs').hidden = document.querySelector('#solana button') !== null }, 900)
  document.querySelectorAll('[data-ouvrir]').forEach((a) => { a.href = ouvrirDans(a.dataset.ouvrir, location.href) })
}

function demarrerWallet() {
  const id = (x) => document.getElementById(x), msg = id('msg')
  const dire = (html, erreur) => { msg.innerHTML = html || ''; msg.classList.toggle('err', !!erreur) }
  const ERREURS = {
    address: t('Cette adresse n’est ni une adresse Solana ni une adresse TON. Vérifie que tu l’as copiée en entier.', 'This is neither a Solana nor a TON address. Check that you copied all of it.'),
    rate: t('Trop de vérifications d’un coup. Réessaie dans une minute.', 'Too many checks at once. Try again in a minute.'),
    network: t('La blockchain ne répond pas pour l’instant. Rien n’a changé pour toi, réessaie dans quelques minutes.', 'The blockchain is not responding right now. Nothing has changed for you, try again in a few minutes.'),
  }
  function montrer() {
    const e = portefeuille.etat()
    id('connecte').hidden = !e; id('choix').hidden = !!e; id('pas-encore').hidden = !!e
    if (!e) return
    id('connecte').classList.toggle('non', !e.holder)
    id('verdict').innerHTML = e.holder ? t('Les 17 jeux sont débloqués', 'All 17 games are unlocked') : t('Pas encore de $FRANC sur cette adresse', 'No $FRANC on this address yet')
    const solde = Number(e.solde) || 0
    id('detail').textContent = `${e.adresse.slice(0, 5)}…${e.adresse.slice(-5)} · ${e.chaine === 'ton' ? 'TON' : 'Solana'} · ${solde.toLocaleString(dit('fr-FR', 'en-GB'), { maximumFractionDigits: 2 })} $FRANC`
    id('suite').href = e.holder ? 'jeux.html' : 'franc.html'
    id('suite').innerHTML = e.holder ? t('Choisir un jeu', 'Pick a game') : t('Acheter du $FRANC', 'Buy $FRANC')
  }
  let occupe = false
  async function verifier(adresse) {
    if (occupe) return
    occupe = true; document.querySelectorAll('#choix button,#reverifier').forEach((b) => { b.disabled = true })
    dire(t('Vérification du solde…', 'Checking the balance…'))
    const r = await portefeuille.verifier(adresse)
    occupe = false; document.querySelectorAll('#choix button,#reverifier').forEach((b) => { b.disabled = false })
    dire(r.erreur ? ERREURS[r.erreur] : '', r.erreur)
    montrer()
    return r
  }

  walletsSolana((trouves) => {
    boutonsSolana(id('solana'), trouves, (nom) => echapper(nom), verifier, () => dire(t('Connexion annulée.', 'Connection cancelled.'), true))
    id('solana-aucun').hidden = id('solana-tel').hidden = trouves.size > 0
  })
  document.querySelectorAll('[data-ouvrir]').forEach((a) => { a.href = ouvrirDans(a.dataset.ouvrir, location.href.split(/[?#]/)[0]) })

  // QR code : le telephone ouvre relier.html dans son wallet, puis envoie son adresse publique ici.
  let qr = null
  function fermerQr() { clearTimeout(qr?.fin); qr?.canal?.fermer(); qr = null; id('qr').hidden = true }
  async function montrerQr(app) {
    fermerQr(); dire('')
    const moi = qr = {}, code = [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, '0')).join('')
    try { await script('js/qrcode.js') } catch { return dire(ERREURS.network, true) }
    if (qr !== moi) return
    const page = new URL('relier.html', location.href); page.search = `pc=${code}&lang=${langue}`
    const dessin = qrcode(0, 'M'); dessin.addData(ouvrirDans(app, page.href)); dessin.make()
    id('qr-code').innerHTML = dessin.createSvgTag({ scalable: true, margin: 8 })
    document.querySelectorAll('.qr-app').forEach((s) => { s.textContent = APPLIS[app].nom })
    id('qr').hidden = false; id('qr').scrollIntoView({ block: 'nearest' })
    moi.canal = canal(code, async (nom, message) => {
      const a = String(message?.adresse || '')
      if (nom !== 'adresse' || !/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(a) || occupe) return
      const r = await verifier(a)
      moi.canal.dire('resultat', { holder: !!r?.holder, erreur: r?.erreur || '' })
      // Laisse partir la reponse avant de couper.
      if (!r?.erreur) setTimeout(() => { if (qr === moi) fermerQr() }, 500)
    })
    moi.fin = setTimeout(() => { fermerQr(); dire(t('Ce QR code a expiré. Choisis ton wallet pour en afficher un nouveau.', 'This QR code has expired. Pick your wallet to show a new one.')) }, 300000)
  }
  document.querySelectorAll('[data-app]').forEach((b) => b.addEventListener('click', () => montrerQr(b.dataset.app)))

  // TON Connect pese 420 Ko : charge seulement si on le demande.
  let ton = null
  id('ton').addEventListener('click', async () => {
    id('ton').disabled = true
    try {
      if (!ton) {
        await script('js/tonconnect-ui.min.js')
        ton = new TON_CONNECT_UI.TonConnectUI({ manifestUrl: CONFIG.tonManifest, language: 'en', uiPreferences: { theme: 'LIGHT' } })
        ton.onStatusChange((w) => { if (w?.account?.address) verifier(TON_CONNECT_UI.toUserFriendlyAddress(w.account.address)) })
      }
      const w = await ton.connectionRestored.then(() => ton.wallet)
      if (w) await verifier(TON_CONNECT_UI.toUserFriendlyAddress(w.account.address)); else await ton.openModal()
    } catch { dire(ERREURS.network, true) }
    id('ton').disabled = false
  })

  id('coller').addEventListener('submit', (e) => {
    e.preventDefault()
    const a = id('adresse').value.trim()
    if (!/^([EU]Q[A-Za-z0-9_-]{46}|[1-9A-HJ-NP-Za-km-z]{32,44})$/.test(a)) return dire(ERREURS.address, true)
    verifier(a)
  })
  id('reverifier').addEventListener('click', () => verifier(portefeuille.etat().adresse))
  id('partir').addEventListener('click', async () => {
    portefeuille.deconnecter(); id('adresse').value = ''; montrer()
    dire(t('Wallet déconnecté de cet appareil.', 'Wallet disconnected from this device.'))
    try { if (ton?.connected) await ton.disconnect(); await window.phantom?.solana?.disconnect?.() } catch { /* deja deconnecte */ }
  })
  document.addEventListener('langue', montrer)
  montrer()
}
