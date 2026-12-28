// ================================================================
//  Pages « Jeux », « un jeu » et « Portefeuille ».
// ================================================================
const vignette = (j) => `<img src="img/jeux/${j.slug}.webp" alt="" width="420" height="525" loading="lazy">`
const nomJeu = (j) => t(echapper(j.fr.nom), echapper(j.en.nom))

/* ---------- Grille des jeux ---------- */
function demarrerJeux() {
  const boutons = document.getElementById('genres'), grille = document.getElementById('grille')
  let genre = ''
  const dessiner = () => {
    boutons.innerHTML = [['', { fr: 'Tous', en: 'All' }], ...Object.entries(GENRES)].map(([id, g]) => `<button type="button" class="puce" data-g="${id}" aria-pressed="${id === genre}">${t(g.fr, g.en)}</button>`).join('')
    grille.innerHTML = JEUX.filter((j) => !genre || j.genre === genre).map((j) => `<li><a href="jeu.html?j=${j.slug}">${vignette(j)}<span class="n">${nomJeu(j)}</span><span class="g">${t(GENRES[j.genre].fr, GENRES[j.genre].en)}</span></a></li>`).join('')
  }
  boutons.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return
    genre = b.dataset.g; dessiner(); boutons.querySelector(`[data-g="${genre}"]`).focus()
  })
  dessiner()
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
  id('fond').src = `img/jeux/${jeu.slug}-xl.webp`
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

  let cadre = null
  id('jouer').addEventListener('click', () => {
    preparerJeux()
    // Sur telephone, le jeu prend tout l'ecran ; le bouton retour ramene ici.
    if (surTelephone()) { location.href = url; return }
    if (typeof Coq !== 'undefined') Coq.pause(true)
    cadre = document.createElement('iframe')
    cadre.src = url; cadre.title = jeu[langue].nom; cadre.allow = 'fullscreen; autoplay; clipboard-write'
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
  document.getElementById('compare').innerHTML = JEUX.map((j) => `<tr><th scope="row"><a href="jeu.html?j=${j.slug}">${nomJeu(j)}</a></th><td>${t(echapper(j.fr.gratuit), echapper(j.en.gratuit))}</td><td>${t(echapper(j.fr.holder), echapper(j.en.holder))}</td></tr>`).join('')
}

/* ---------- Portefeuille ---------- */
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
  }

  // Wallets Solana de ce navigateur. Les extensions s'annoncent toutes seules (norme Wallet Standard) ;
  // on ne lit que l'adresse publique, sans demander de signature.
  const trouves = new Map()
  const ajouter = (nom, icone, connecter) => { if (!trouves.has(nom)) { trouves.set(nom, { icone, connecter }); dessinerSolana() } }
  const norme = Object.freeze({ register: (...liste) => {
    for (const w of liste) {
      const c = w?.features?.['standard:connect']
      if (c && w.chains?.some((x) => String(x).startsWith('solana:'))) ajouter(String(w.name), w.icon, async () => { const r = await c.connect(); return (r?.accounts || w.accounts)[0]?.address })
    }
    return () => {}
  } })
  function dessinerSolana() {
    const zone = id('solana'); zone.replaceChildren()
    for (const [nom, w] of trouves) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'
      if (/^data:image\//.test(w.icone || '')) { const im = new Image(24, 24); im.src = w.icone; im.alt = ''; b.append(im) }
      b.append(nom)
      b.addEventListener('click', async () => {
        try { const a = await w.connecter(); if (a) await verifier(String(a)) } catch { dire(t('Connexion annulée.', 'Connection cancelled.'), true) }
      })
      zone.append(b)
    }
    id('solana-aucun').hidden = trouves.size > 0
  }
  const direct = (p) => async () => { const r = await p.connect(); return (r?.publicKey || p.publicKey)?.toString() }
  function chercherSolana() {
    addEventListener('wallet-standard:register-wallet', (e) => { try { e.detail(norme) } catch { /* extension mal faite */ } })
    dispatchEvent(new CustomEvent('wallet-standard:app-ready', { detail: norme }))
    // Versions plus anciennes, qui ne s'annoncent pas.
    setTimeout(() => {
      if (window.phantom?.solana) ajouter('Phantom', null, direct(window.phantom.solana))
      if (window.solflare?.isSolflare) ajouter('Solflare', null, direct(window.solflare))
    }, 400)
    dessinerSolana()
  }
  id('ouvrir-phantom').href = `https://phantom.app/ul/browse/${encodeURIComponent(location.href.split(/[?#]/)[0])}?ref=${encodeURIComponent(location.origin)}`

  // TON Connect pese 420 Ko : charge seulement si on le demande.
  let ton = null
  id('ton').addEventListener('click', async () => {
    id('ton').disabled = true
    try {
      if (!ton) {
        await new Promise((ok, ko) => { const s = document.createElement('script'); s.src = 'js/tonconnect-ui.min.js'; s.onload = ok; s.onerror = ko; document.head.append(s) })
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
  chercherSolana()
  montrer()
}
