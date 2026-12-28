// ================================================================
//  La petite vie de Francis, en haut de chaque page : il se promene, il
//  tente de voler, il dort, un poussin le reveille, Chantal nettoie derriere
//  lui, son amoureuse lui brise le coeur... puis il s'endort jusqu'au prochain mouvement.
//  Le dessin est anime par puppet.js ; ici, seulement le scenario.
//  Rien ne bouge si le visiteur a demande moins d'animations.
// ================================================================
// Articulations du dessin, reprises de tamagotchi/js/puppet_rigs.js.
var PUPPET_RIGS = { coq_adulte:{src:'img/coq/coq_adulte.png',w:427,h:640,kind:'bird',box:[13,20,376,554],hem:[[0,277],[11,277],[16,343],[24,358],[30,357],[32,350],[35,376],[41,389],[48,396],[55,395],[56,388],[64,396],[72,393],[76,406],[81,406],[92,417],[97,416],[103,423],[111,424],[120,433],[135,463],[150,475],[151,471],[178,471],[179,477],[198,470],[209,456],[216,455],[237,481],[238,471],[267,471],[268,475],[298,455],[307,435],[320,422],[333,416],[336,407],[345,406],[350,398],[358,395],[361,384],[368,378],[372,147],[377,136],[426,136]],legs:[{h:471,a:[163,505],r:[[445,151,178],[459,151,178],[471,151,178],[482,147,181],[492,145,181],[503,144,182],[514,111,210],[524,111,216],[535,111,222],[545,143,222],[556,151,218]]},{h:471,a:[258,500],r:[[445,238,267],[459,238,267],[471,238,267],[481,235,271],[490,237,273],[500,233,285],[510,217,329],[520,216,336],[530,218,336],[539,252,336],[549,290,303]]}],bare:[['img/coq/sans_aile.webp',66,276,156,150],['img/coq/sans_aile_relief.webp',66,276,156,150]],shoulder:[[186,318],[338,312]],neck:[255,310,355,200],split:[145,180,180],tail:[160,310,-0.93,-0.36,120],wing:[140,350,70,70,185,310],beak:[310,205],jaw:[241,304,[186.5,182,180,188],[187.5,193.5,193.5,199],[188.5,196,206.5,200],[191,207,215,203],[200,191,188,197],[205,204,203,201]],brow:[[245,117,30,13]],face:[290,165,90],eyes:[[246,157,20,18],[325,156,15,17]],lid:[163,62,5]},
  poule_adulte:{src:'img/coq/poule_adulte.webp',w:427,h:640,kind:'bird',box:[14,58,391,574],hem:[[0,287],[12,287],[15,301],[21,300],[23,356],[33,359],[38,346],[44,378],[52,393],[62,392],[63,376],[64,445],[80,445],[81,450],[89,454],[120,454],[134,485],[153,500],[154,496],[180,496],[181,500],[198,495],[205,483],[227,483],[247,502],[248,491],[274,491],[275,495],[291,484],[310,458],[334,437],[362,421],[370,409],[375,383],[378,224],[392,187],[426,187]],legs:[{h:496,a:[168,525],r:[[470,154,180],[484,154,180],[496,154,180],[506,152,183],[516,151,187],[526,143,195],[536,125,225],[546,125,228],[556,125,232],[566,141,207],[576,146,204]]},{h:491,a:[266,520],r:[[465,248,274],[479,248,274],[491,248,274],[500,245,278],[508,247,285],[517,243,329],[526,225,343],[534,225,347],[543,228,347],[551,270,345],[560,306,320]]}],neck:[265,330,370,240],split:[146,200,175],tail:[150,320,-0.9,-0.43,120],wing:[130,385,72,75,185,330],beak:[330,245],jaw:[252,329,[236,233,232,238],[238.5,247,248,249.5],[240,248.5,249.5,251],[243,258.5,262,253],[253,244,241,248],[259,259,258,252]],brow:[[256,160,30,14],[336,161,19,13]],face:[300,210,90],eyes:[[258,200,21,20],[335,200,13,19]],lid:[132,65,31]},
  poussin:{src:'img/coq/poussin.webp',w:427,h:640,kind:'bird',box:[14,22,416,590],hem:[[0,328],[13,328],[17,357],[32,383],[42,438],[49,444],[52,457],[64,466],[66,474],[82,490],[119,515],[133,520],[134,514],[166,514],[167,521],[188,513],[208,518],[245,518],[246,511],[277,511],[278,514],[301,505],[342,476],[347,476],[387,422],[398,384],[399,282],[411,256],[412,185],[417,179],[426,179]],legs:[{h:514,a:[150,548],r:[[488,134,166],[502,134,166],[514,134,166],[524,131,169],[534,134,172],[543,131,179],[553,114,216],[563,113,222],[572,114,224],[582,130,223],[592,135,199]]},{h:511,a:[262,540],r:[[485,246,277],[499,246,277],[511,246,277],[519,243,281],[528,246,288],[536,227,333],[544,222,341],[552,222,343],[560,222,343],[569,256,338],[577,275,303]]}],neck:[255,310,345,255],split:[108,235,138],tail:[120,330,-0.85,-0.5,90],wing:[140,375,80,70,185,325],beak:[335,250],jaw:[264,336,[250,235,235,245],[254,252.5,255,259],[255,254,257,260],[258,265,272,260],[262,253,250,258],[267,267,268,260]],face:[300,215,110],eyes:[[240,213,28,24],[355,201,20,23]],lid:[208,143,32],stride:72},
  chantal:{left:1,src:'img/coq/chantal.webp',w:467,h:700,kind:'biped',box:[37,60,397,585],hem:[[0,441],[35,441],[46,488],[57,501],[76,509],[97,510],[121,509],[137,504],[142,512],[164,523],[165,530],[219,530],[220,534],[245,534],[246,530],[290,530],[291,534],[294,528],[334,515],[348,502],[352,281],[357,270],[358,250],[385,240],[395,229],[398,217],[466,217]],legs:[{h:530,a:[268,552],r:[[504,246,290],[518,246,290],[530,246,290],[537,243,293],[544,237,295],[551,228,296],[558,224,296],[566,222,296],[573,222,294],[580,222,283],[587,229,270]]},{h:530,a:[195,540],r:[[504,165,219],[518,165,219],[530,165,219],[535,155,223],[541,146,225],[546,143,225],[552,142,225],[557,142,224],[562,142,223],[568,144,216],[573,149,192]]}],neck:[235,285,305,262],tail:[300,390,1,0,45],face:[220,215,90],eyes:[[182,200,17,21],[254,201,19,22]],lid:[236,186,147],basket:[112,365],tailY:[352,432]} }

/* ---------- Ailes déployées : des plumes peintes une fois, puis articulées à chaque image ---------- */
const Ailes = (() => {
  const L = 200, H = 60, lisse = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
  // Une plume couchée vers la droite. teintes : base, milieu, bout, liseré clair.
  function plume([base, milieu, bout, clair], sombre) {
    const c = document.createElement('canvas'); c.width = L + 8; c.height = H + 8
    const x = c.getContext('2d'); x.translate(4, 4 + H / 2)
    const forme = () => { x.beginPath(); x.moveTo(0, -5); x.bezierCurveTo(L * .3, -H * .4, L * .68, -H * .52, L * .9, -H * .3); x.quadraticCurveTo(L * 1.02, -H * .08, L * .97, H * .06); x.bezierCurveTo(L * .84, H * .46, L * .4, H * .5, 0, 5); x.closePath() }
    const g = x.createLinearGradient(0, 0, L, 0); g.addColorStop(0, base); g.addColorStop(.5, milieu); g.addColorStop(1, bout)
    forme(); x.fillStyle = g; x.fill(); x.save(); x.clip()
    const v = x.createLinearGradient(0, -H / 2, 0, H / 2); v.addColorStop(0, 'rgba(255,214,140,.34)'); v.addColorStop(.42, 'rgba(255,190,110,.04)'); v.addColorStop(1, 'rgba(30,6,0,.5)')
    x.fillStyle = v; x.fillRect(0, -H, L, H * 2)
    x.lineWidth = 1.6
    for (let i = 0; i < 26; i++) { const p = 14 + i * 7.2; x.strokeStyle = i % 3 ? 'rgba(40,8,0,.2)' : clair; x.beginPath(); x.moveTo(p, 0); x.quadraticCurveTo(p + 12, -H * .2, p + 30, -H * .5); x.moveTo(p, 0); x.quadraticCurveTo(p + 12, H * .2, p + 30, H * .5); x.stroke() }
    x.restore(); x.strokeStyle = 'rgba(255,205,130,.55)'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(L * .5, -5, L * .93, -2); x.stroke()
    if (sombre) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(38,8,20,.34)'; x.fillRect(-4, -H, L + 8, H * 2); x.globalCompositeOperation = 'source-over' }
    forme(); x.strokeStyle = '#3a1204'; x.lineWidth = 4; x.lineJoin = 'round'; x.stroke()
    return c
  }
  const TEINTES = { remige: ['#a8420a', '#8a3006', '#4a1504', 'rgba(255,160,70,.22)'], second: ['#c25a0a', '#ad4406', '#742505', 'rgba(255,180,90,.26)'], grande: ['#dc740c', '#d8650a', '#a94106', 'rgba(255,200,100,.32)'], petite: ['#ee9015', '#fba31c', '#de7510', 'rgba(255,228,140,.45)'] }
  let jeux = null
  const BRAS = 92, MAIN = 62

  // Repère : l'épaule en 0,0, l'aile vers la droite, les plumes vers le bas. c est déjà à l'échelle du dessin.
  function dessiner(c, p, loin) {
    jeux ||= [0, 1].map((s) => Object.fromEntries(Object.entries(TEINTES).map(([k, v]) => [k, plume(v, s)])))
    const o = p.wo, leve = loin ? p.wb : p.wa, retard = p.wl, img = jeux[loin]
    const deplie = lisse(.15, 1, o), m = (a, b) => a + (b - a) * deplie
    c.globalAlpha *= lisse(0, .16, o)
    c.rotate(-leve * lisse(.1, .8, o) + m(.5, 0)); c.scale(loin ? .86 : 1, 1)
    // Le poignet reste plié tant que l'aile n'est pas ouverte, et cède un peu à chaque battement.
    const coude = m(.25, -.16), px = Math.cos(coude) * BRAS * m(.5, 1), py = Math.sin(coude) * BRAS * m(.5, 1), poignet = m(.5, .1) + retard * .7
    const poser = (nom, x, y, angle, long, large) => { c.save(); c.translate(x, y); c.rotate(angle); c.drawImage(img[nom], -4 * long / L, -large / 2, long * (L + 8) / L, large); c.restore() }
    const main = (f) => [px + Math.cos(poignet) * MAIN * f * m(.35, 1), py + Math.sin(poignet) * MAIN * f * m(.35, 1)]
    // Rangs, du fond vers le dessus. Main : la dernière plume prolonge l'aile. Bras : les plus proches du corps, plus courtes, l'épousent.
    const rang = (n, f) => { for (let i = 0; i < n; i++) f(i / (n - 1)) }, envers = (n, f) => rang(n, (q) => f(1 - q))
    rang(7, (f) => { const [x, y] = main(f); poser('remige', x, y, m(.32 - .05 * f, 1.2 - 1.1 * f) + poignet * .4 + retard * (.35 + .75 * f), m(105, 128 + 40 * Math.sin(f * 2.2)), m(34, 47 - 8 * f)) })
    envers(6, (f) => poser('second', px * f, py * f, m(.4, 1.95 - .7 * f) + retard * .3, m(84, 78 + 46 * f), m(34, 46)))
    envers(5, (f) => { const [x, y] = main(f); poser('grande', x, y - 2, m(.34, 1.16 - .94 * f) + poignet * .4 + retard * .3 * f, m(56, 74 + 10 * f), m(27, 38)) })
    envers(5, (f) => poser('grande', px * f, py * f - 2, m(.4, 1.95 - .7 * f), m(54, 50 + 18 * f), m(30, 41)))
    envers(4, (f) => { const [x, y] = main(f); poser('petite', x, y - 4, m(.36, 1.08 - .82 * f) + poignet * .4, m(34, 44), m(22, 30)) })
    envers(5, (f) => poser('petite', px * f - 4, py * f - 5, m(.42, 2.05 - .85 * f), m(38, 36 + 8 * f), m(25, 33)))
  }
  return { dessiner }
})()

/* ---------- Son portrait (« Qui sommes-nous ? ») : il reste sur place, ouvre ses ailes, se dandine, baille ---------- */
function animerPortrait() {
  const cadre = document.querySelector('.portrait'), fixe = cadre?.querySelector('img')
  if (!fixe) return
  // Le dessin anime se pose exactement sur l'image, qui reste la tant qu'il n'est pas pret.
  const img = new Image(427, 640); img.className = 'anime'; img.alt = ''
  img.onload = () => {
    cadre.append(img)
    const a = Puppet.attach(img), DUREE = { deploie: 4.6, dandine: 4.4, baille: 3.2 }
    a.deco = Ailes.dessiner; a.hidden = true
    let suite = ['deploie', 'dandine', 'baille'], dernier = '', reste = 1.3, avant = 0
    new IntersectionObserver((e) => { a.hidden = !e[0].isIntersecting }).observe(cadre)   // hors de l'ecran, il se repose
    requestAnimationFrame(function image(now) {
      requestAnimationFrame(image)
      const dt = Math.min(.05, (now - avant) / 1000); avant = now
      if (a.gl) fixe.style.opacity = 0
      if (a.hidden || !a.gl || (reste -= dt) > 0) return
      // Tous les gestes a chaque tour, dans le desordre, jamais deux fois le meme d'affilee.
      if (!suite.length) do suite = Object.keys(DUREE).sort(() => Math.random() - .5); while (suite[0] === dernier)
      dernier = suite.shift(); a.play(dernier); reste = DUREE[dernier] + 1.2 + Math.random() * 1.8
    })
  }
  img.src = 'img/coq/coq_adulte.png'
}

/* ---------- La petite vie de Francis : six actes a la suite, puis il s'endort ---------- */
const Coq = (() => {
  const alea = (a, b) => a + Math.random() * (b - a), auHasard = (l) => l[Math.floor(Math.random() * l.length)]
  const COEUR = 'M16 29C4 20 1 14 1 9a8 8 0 0 1 15-3.4A8 8 0 0 1 31 9c0 5-3 11-15 20Z'
  const DESSINS = {
    coeur: `<svg viewBox="0 0 32 31"><path d="${COEUR}" fill="#E8174B" stroke="#7A0B2A" stroke-width="1.6" stroke-linejoin="round"/><path d="M6 9.5C6 7 7.6 5.4 9.8 5.2" stroke="#FFC2D2" stroke-width="2.4" stroke-linecap="round" fill="none"/></svg>`,
    caca: '<svg viewBox="0 0 32 32"><g fill="#7B4A22" stroke="#472609" stroke-width="1.6" stroke-linejoin="round"><path d="M4 30c-4-1-4-8 2-8h20c6 0 6 7 2 8Z"/><path d="M8 22c-4-1-3-7 1-7h14c4 0 5 6 1 7Z"/><path d="M12 15c-3-1-2-5 1-5 3 0 4-2 3-5 4 1 6 4 5 6 2 1 1 4-1 4Z"/></g><path d="M8 26h7M12 18.5h5" stroke="#B98552" stroke-width="1.8" stroke-linecap="round"/></svg>',
    oeuf: '<svg viewBox="0 0 24 30"><path d="M12 1.5c5 0 9.5 8.5 9.5 15.5S17 28.5 12 28.5 2.5 24 2.5 17 7 1.5 12 1.5Z" fill="#FFF3DF" stroke="#8A6236" stroke-width="1.5"/><path d="M7 15c.3-3.5 1.6-6 3.2-7.5" stroke="#fff" stroke-width="2.6" stroke-linecap="round" fill="none"/></svg>',
    balai: '<svg viewBox="0 0 30 84"><path d="M15 2v54" stroke="#8A5A2B" stroke-width="4" stroke-linecap="round"/><path d="M10 54h10l6 26c-7 3-15 3-22 0Z" fill="#E9B44C" stroke="#8A5A16" stroke-width="1.6" stroke-linejoin="round"/><path d="M11 62 9 80M15 60v21M19 62l2 18" stroke="#A8731F" stroke-width="1.4"/><path d="M9.5 58h11" stroke="#C8102E" stroke-width="3"/></svg>',
  }
  let lane, W = 0, F, P, C, Q, amis, petit, arret = false, visible = true, avant = 0, dodo = 0, reveil = false
  const troupe = [], taches = new Set()

  // Une tache avance a chaque image, et s'arrete avec la page. dt en secondes, t = temps passe dedans.
  const faire = (f) => new Promise((ok) => taches.add({ f, t: 0, ok }))
  const attendre = (s) => faire((dt, t) => t >= s)

  /* --- Les personnages. x = leur milieu, en pixels depuis la gauche du bandeau --- */
  function creer(nom, classe, w, h) {
    const el = document.createElement('div'); el.className = 'coq absent ' + classe
    el.innerHTML = `<img src="img/coq/${nom}" alt="" width="${w}" height="${h}">`
    lane.append(el)
    const p = { el, x: -999, l: 0, la: false }, img = el.firstChild
    p.pret = new Promise((ok, ko) => { const oui = () => { p.a = Puppet.attach(img); p.a.hidden = true; ok() }; img.complete && img.naturalWidth ? oui() : (img.onload = oui, img.onerror = ko) })
    troupe.push(p); return p
  }
  const entre = (p, x, sens) => { p.x = x; p.la = true; p.a.facing = p.a.face = sens; p.a.setState('idle'); p.a.setMood(false); p.el.classList.remove('absent') }
  const sort = (p) => { p.la = false; p.el.classList.add('absent') }
  const marcher = (p, but, v) => { let e = 0; return faire((dt) => {
    const r = but() - p.x, reste = Math.abs(r)
    if (reste < 1) return true
    p.a.look(r)
    e += (Math.min(v, Math.sqrt(v * 2.4 * reste) + 5) - e) * Math.min(1, dt * 5)
    const d = Math.min(reste, e * dt); p.x += Math.sign(r) * d; p.a.walk(d / (p.a.k || .2))
    return false
  }) }
  const partir = (p, sens, v) => marcher(p, () => (sens > 0 ? W + p.l * .8 : -p.l * .8), v).then(() => sort(p))
  // Un bond : il se tasse, saute, retombe. d = pixels parcourus en l'air.
  const bondir = (p, d = 0) => { let fait = 0; p.a.play('bond'); return faire((dt, t) => { const x = d * Math.min(1, Math.max(0, (t - .1) / .32)); p.x += x - fait; fait = x; return t >= .5 }) }
  const geste = (p, nom, s) => { p.a.play(nom); return attendre(s) }

  /* --- Les accessoires --- */
  const jeter = (e, ms) => { if (ms) setTimeout(() => e.remove(), ms); return e }
  function bulle(p, fr, en, s = 1.7, cote = 0) {
    lane.querySelectorAll('.bulle').forEach((e) => e.remove())
    for (const q of troupe) q.el.style.zIndex = q === p ? 1 : 0   // celui qui parle passe devant
    // cote : le cote voulu ; s'il n'y a pas la place, elle passe de l'autre, au-dessus des tetes
    const serre = cote && (cote > 0 ? W - p.x : p.x) < 120, gauche = cote ? (cote < 0) !== serre : p.x > W * (W > 700 ? .55 : .44)
    const b = document.createElement('span'); b.className = 'bulle' + (gauche ? ' g' : '') + (serre ? ' haut' : ''); b.textContent = dit(fr, en)
    p.el.append(b); jeter(b, s * 1000)
  }
  const placer = (o, x, bas) => { o.style.left = x / W * 100 + '%'; o.style.bottom = bas + 'px' }   // en %, pour suivre le bandeau
  function poser(nom, classe, x, bas = 0) {
    const o = document.createElement('i'); o.className = 'objet ' + classe; o.innerHTML = DESSINS[nom] || ''
    placer(o, x, bas); lane.append(o); return o
  }
  function semer(p, classe, n, x = p.x) {
    for (let i = 0; i < n; i++) {
      const e = document.createElement('i'); e.className = classe
      e.style.cssText = `left:${x + p.l * alea(-.25, .3)}px;--dx:${alea(-60, 60)}px;--dy:${alea(-46, -8)}px;--r:${alea(-220, 220)}deg;animation-delay:${alea(0, .18)}s`
      lane.append(jeter(e, 1900))
    }
  }

  // Des plumes restent par terre apres ses chutes, jusqu'au grand menage de Chantal.
  const auSol = () => [...lane.querySelectorAll('.duvet:not(.balaye)')]
  function joncher(n, x, large) {
    for (let i = auSol().length; i < 16 && n--; i++) {
      const ou = Math.min(W - 10, Math.max(10, x + alea(-1, 1) * large)), o = poser('', 'duvet', ou, alea(-1, 6))
      o.part = ou / W; o.style.rotate = alea(-50, 50) + 'deg'; o.style.animationDelay = alea(0, .5) + 's'
    }
  }

  /* --- Ses grands moments --- */
  const cocorico = () => { bulle(F, 'Cocorico !', 'Cock-a-doodle-doo!', 2); return geste(F, 'crow', 2.7) }
  function voler(sens) {
    let parti = false, chute = false, vite = 150
    F.a.look(sens); F.a.play('vol')
    return faire((dt, t) => {
      // Il parcourt 1,37 fois sa vitesse : sur un telephone, il ralentit pour tomber dans l'ecran.
      if (!parti && t >= .95) { parti = true; vite = Math.min(150, Math.max(30, ((sens > 0 ? W - F.x : F.x) - F.l * 1.15) / 1.37)); semer(F, 'plume', 3) }
      if (t < .95) return false   // il ouvre ses ailes et prend son élan
      // Il avance sur sa lancee, s'arrete en l'air, puis tombe tout droit.
      if (t < 2.94) F.x += sens * (t < 2 ? vite : vite * Math.max(.15, 1 - (t - 2) * 2)) * dt
      else if (!chute) { chute = true; F.a.poke(); semer(F, 'plume', 6); semer(F, 'poussiere', 7); joncher(4, F.x, F.l * 1.3); bulle(F, 'Aïe !', 'Ouch!', 1.1) }
      return t >= 5
    })
  }
  const bailler = () => { bulle(F, 'Aaaaah…', 'Yaaawn…', 2.3); return geste(F, 'baille', 3.2) }
  // Il dort le temps de ce qui se passe « pendant », puis se reveille en sursaut.
  async function dormir(pendant) {
    F.a.setState('sleeping')
    const z = document.createElement('span'); z.className = 'zzz'; z.innerHTML = '<i>z</i><i>z</i><i>z</i>'; F.el.append(z)
    await pendant()
    z.remove(); F.a.setState('idle'); bulle(F, 'Hein ?!', 'Huh?!', 1.1)
    if (Q.la) partir(Q, Q.a.facing, Math.max(170, W / 6))   // le poussin file, tout content de lui
    await geste(F, 'startle', .6); await geste(F, 'shake', 1.1)
  }
  // Le poussin vient de ce cote et piaille a l'oreille de Francis.
  async function reveiller(cote) {
    entre(Q, cote > 0 ? W + Q.l : -Q.l, -cote)
    await marcher(Q, () => F.x + cote * F.l * .72, Math.max(110, W / 8))
    await attendre(.35); bulle(Q, 'PIOU !!!', 'CHEEP!!!', 1.3, cote); await bondir(Q); await bondir(Q)
  }
  // Francis se rend a cet endroit du bandeau, en entrant d'abord s'il n'est pas la.
  const venir = (part, v) => { if (!F.la) entre(F, -F.l, 1); return marcher(F, () => W * part, v) }
  // Son coin a lui : juste a droite de l'horloge ; sans horloge (telephone), tout au bord.
  const coin = () => { const h = document.querySelector('.horloge')?.getBoundingClientRect(); return h?.width ? h.right + F.l * .55 : W > 700 ? W * .12 : F.l * .44 }
  // La ou il dort. Sur telephone : entre le wallet et les drapeaux, pour ne cacher ni l'un ni les autres.
  const lit = () => {
    const bord = (s) => document.querySelector(s)?.getBoundingClientRect(), h = bord('.horloge'), w = bord('.bourse b'), d = bord('.lang')
    return h?.width || !w?.width || !d?.width || d.left < w.right ? coin() : (w.right + d.left) / 2
  }
  // De quel cote il a le plus de place : c'est de la qu'arrivent les autres.
  const large = () => (F.x < W / 2 ? 1 : -1)

  /* --- Les actes --- */
  async function traverser() {
    if (!F.la) entre(F, -F.l, 1)
    await marcher(F, () => Math.max(coin(), W * .15), 62); F.a.look(1)
    await cocorico()
    const elan = alea(.38, .42); await marcher(F, () => Math.max(W * elan, coin() + F.l), W > 700 ? 250 : 170)
    await voler(1); await geste(F, 'shake', 1.1)
    await partir(F, 1, W > 700 ? 170 : 90)
    await attendre(alea(.8, 1.6))
  }

  async function revenir() {
    if (!F.la) entre(F, W + F.l, -1)
    await marcher(F, () => W * .76, 55)
    await bailler(); await geste(F, 'stretch', 1.6)
    await dormir(async () => {
      await attendre(1.4)
      if (!await petit) return attendre(4)
      // Le poussin traverse sans bruit, revient... et ne resiste pas.
      entre(Q, -Q.l, 1); await partir(Q, 1, Math.max(80, W / 9)); await attendre(.6)
      await reveiller(1)
    })
    F.a.look(-1); bulle(F, 'Cette fois, je vole !', 'This time, I’ll fly!', 1.6); await geste(F, 'flap', 1.2)
    await marcher(F, () => W * .6, W > 700 ? 230 : 120)
    await voler(-1); await geste(F, 'shake', 1.1)
  }

  // Chantal balaie tout le bandeau, de gauche a droite ; Francis saute par-dessus le balai.
  async function menage() {
    await venir(alea(.46, .58), 60); F.a.look(-1)
    if (auSol().length < 9) joncher(9, W / 2, W * .42)
    entre(C, -C.l, 1)
    const balai = poser('balai', 'balai tenu', 0); balai.removeAttribute('style'); C.el.append(balai)
    let coup = 0, poudre = 0, saut = false, dit1 = false, dit2 = false
    const veille = faire((dt, t) => {
      const bout = C.x + C.l * .42
      if (t >= coup) { coup += 3.2; C.a.play('balaie') }
      if (t >= poudre) { poudre += .3; semer(C, 'poussiere', 1, bout) }
      for (const o of auSol()) if (o.part * W < bout + 4) { o.classList.add('balaye'); jeter(o, 700) }
      if (!dit1 && C.x > Math.max(C.l * .5, coin() - F.l)) { dit1 = true; bulle(C, 'Oh là là, ces plumes !', 'Oh my, these feathers!', 1.9) }
      if (!saut && bout > F.x - F.l * .7) { saut = true; bulle(C, 'Pardon, Francis !', 'Excuse me, Francis!', 1.6); bondir(F).then(() => bondir(F)).then(() => bondir(F)).then(() => F.a.look(1)) }
      if (!dit2 && C.x > W * .8) { dit2 = true; bulle(C, 'Et voilà !', 'There we go!', 1.5) }
      return !C.la
    })
    await partir(C, 1, Math.max(64, W / 13)); await veille; balai.remove()
    await attendre(.6)
  }

  async function petitCoin() {
    const s = F.la && F.x > W * .5 ? -1 : 1
    await venir(s > 0 ? .4 : .6, 55); F.a.look(s)
    F.a.lookAt(-1, 0, .8); await attendre(.9); F.a.lookAt(1, 0, .8); await attendre(.9)   // personne ne regarde ?
    F.a.play('pousse'); await attendre(1.6)
    const part = (F.x - s * F.l * .3) / W, ou = () => part * W, caca = poser('caca', 'caca', ou())
    await attendre(1.1)
    await marcher(F, () => ou() + s * F.l * 1.35, 60); F.a.look(-s); bulle(F, 'Oups…', 'Oops…', 1.3)
    entre(C, s > 0 ? -C.l : W + C.l, s)
    await marcher(C, () => ou() - s * C.l * .72, 105); C.a.look(s)
    bulle(C, 'Oh, Francis !', 'Oh, Francis!', 1.6); C.a.play('wave'); F.a.play('wince'); await attendre(1.5)
    const balai = poser('balai', 'balai', ou() - s * C.l * .3); C.a.play('balaie')
    let poudre = 0
    await faire((dt, t) => {
      if (t > poudre) { poudre += .5; semer(C, 'poussiere', 2, ou()) }
      caca.style.transform = `translateX(-50%) scale(${Math.max(0, 1 - Math.max(0, t - .7) / 2.1).toFixed(3)})`
      return t >= 3.1
    })
    caca.remove(); balai.remove()
    bulle(C, 'Tout propre !', 'All clean!', 1.6); F.a.play('joy'); await attendre(1.6)
    await Promise.all([partir(C, -s, 100), attendre(1).then(() => geste(F, 'tilt', 1.7))])
  }

  // Un poussin traverse en sautillant ; Francis le suit des yeux, puis veut faire pareil.
  async function sautiller() {
    if (!F.la) await venir(alea(.42, .58), 60)
    const s = Math.random() < .5 ? 1 : -1, pas = Math.max(32, W / 24)
    entre(Q, s > 0 ? -Q.l * .6 : W + Q.l * .6, s)
    for (let n = 1; s > 0 ? Q.x < W + Q.l * .6 : Q.x > -Q.l * .6; n++) {
      if (Math.abs(Q.x - F.x) > F.l * .3) F.a.look(Q.x - F.x)
      F.a.lookAt(Math.sign(Q.x - F.x) * .7, .6, .8)
      if (n % 5 === 2) bulle(Q, 'Piou !', 'Cheep!', .9)
      await bondir(Q, s * pas)
    }
    sort(Q)
    const v = large(); F.a.look(v); bulle(F, 'Moi aussi !', 'Me too!', 1.4); await attendre(.5)
    for (let i = 0; i < 4; i++) await bondir(F, v * F.l * .42)
    await geste(F, 'flap', 1.2)
  }

  async function amour() {
    if (!F.la) await venir(.3, 60)
    const s = large(), ici = () => W / 2 - s * F.l * .42
    entre(P, s > 0 ? W + P.l : -P.l, -s); F.a.look(s)
    const arrive = marcher(P, () => W / 2 + s * P.l * .42, 58)
    await attendre(.9); bulle(F, 'Oh ! Mon amour !', 'Oh! My love!', 1.7); await geste(F, 'startle', .6)
    await Promise.all([marcher(F, ici, 95), arrive]); F.a.look(s); P.a.look(-s)

    const coeur = poser('coeur', 'coeur', W / 2, F.l * 1.42); F.a.setState('cuddle'); P.a.setState('cuddle')
    let semis = .3
    await faire((dt, t) => {
      if (t > semis) { semis += .38; const c = poser('coeur', 'petit', W / 2 + alea(-1, 1) * F.l * .9, F.l * alea(.5, 1.2)); c.style.setProperty('--dx', alea(-24, 24) + 'px'); jeter(c, 1700) }
      return t >= 3.6
    })
    coeur.remove(); F.a.setState('idle'); P.a.setState('idle')

    P.a.play('pousse'); await attendre(1.6)
    const nid = (P.x + s * P.l * .36) / W, ou = () => nid * W, oeuf = poser('oeuf', 'oeuf', ou())
    await attendre(.9); bulle(P, 'Cot cot codec !', 'Cluck cluck!', 1.6); F.a.play('joy'); await attendre(1.5)

    entre(C, s > 0 ? W + C.l : -C.l, -s)
    await marcher(C, () => ou() + s * C.l * .5, 105); C.a.look(-s); P.a.look(s)
    C.a.play('ramasse'); await attendre(.75)
    // L'œuf saute dans le panier
    await faire((dt, t) => {
      const u = Math.min(1, t / .55), fx = C.x - s * C.l * .26
      placer(oeuf, ou() + (fx - ou()) * u, C.l * (.4 * u + .75 * u * (1 - u))); oeuf.style.opacity = u > .9 ? 0 : 1
      return u >= 1
    })
    oeuf.remove(); await attendre(.6)
    bulle(C, 'Quel bel œuf !', 'What a lovely egg!', 1.6); await geste(C, 'wave', 1.5)
    await partir(C, s, 105)

    P.a.look(-s); await attendre(.5); bulle(P, 'Adieu, Francis…', 'Farewell, Francis…', 1.8); F.a.play('tilt'); await attendre(1.7)
    const part = partir(P, s, 62)
    await attendre(.9); bulle(F, 'Reviens !', 'Come back!', 1.4)
    await marcher(F, () => ici() + s * F.l * .7, 40); await part
    // Le cœur bat au-dessus de sa tête, puis se brise
    const b = document.createElement('span'); b.className = 'brise'; b.innerHTML = `<i>${DESSINS.coeur}</i><i>${DESSINS.coeur}</i>`; F.el.append(b)
    await attendre(1.3); b.classList.add('casse'); F.a.play('wince'); F.a.setMood(true); F.a.setState('sad')
    await attendre(5.2); b.remove()
  }

  // Tout est joue : il regagne son coin et dort, jusqu'a ce que le visiteur reprenne sa navigation.
  async function finir() {
    await marcher(F, lit, 46); F.a.look(1); F.a.setMood(false); F.a.setState('idle')
    await bailler()
    dodo = performance.now(); reveil = false
    await dormir(async () => {
      await faire(() => reveil)
      if (await petit) await reveiller(F.x > F.l * 1.3 ? -1 : 1)   // le visiteur est la : le poussin court le prevenir
    })
    dodo = 0
  }

  const noter = (n) => { try { sessionStorage.acte = n } catch {} }
  async function vivre() {
    let n = 0; try { n = +sessionStorage.acte || 0 } catch {}
    const actes = [traverser, revenir, menage, petitCoin, sautiller, amour], besoin = [1, 1, amis, amis, petit, amis]
    for (; ; n = 0) {
      // En changeant de page, le visiteur retrouve la suite de l'histoire.
      for (; n < actes.length; n++) { noter((n + 1) % actes.length); if (await besoin[n]) await actes[n](); await attendre(alea(.4, 1)) }
      await finir()
    }
  }

  function image(now) {
    requestAnimationFrame(image)
    const dt = Math.min(.05, (now - avant) / 1000), repos = arret || !visible; avant = now
    // Endormi depuis longtemps devant un visiteur absent : on epargne sa batterie.
    for (const p of troupe) if (p.a) p.a.hidden = repos || !p.la || (dodo && !reveil && now - dodo > 90000)
    if (repos) return
    for (const k of [...taches]) { k.t += dt; if (k.f(dt, k.t)) { taches.delete(k); k.ok() } }
    for (const p of troupe) if (p.la) p.el.style.transform = `translateX(${(p.x - p.l / 2).toFixed(1)}px)`
  }

  return {
    demarrer() {
      if (lane || matchMedia('(prefers-reduced-motion:reduce)').matches) return
      animerPortrait()
      lane = document.createElement('div'); lane.className = 'piste'; lane.setAttribute('aria-hidden', 'true')
      document.querySelector('.top').append(lane)
      P = creer('poule_adulte.webp', 'poule', 427, 640); F = creer('coq_adulte.png', 'francis', 427, 640); C = creer('chantal.webp', 'chantal', 467, 700); Q = creer('poussin.webp', 'poussin', 427, 640)
      amis = Promise.all([P.pret, C.pret]).then(() => true, () => false)
      petit = Q.pret.then(() => true, () => false)
      const mesurer = () => { const avantW = W; W = lane.offsetWidth; for (const p of troupe) { p.l = p.el.offsetWidth; if (avantW && p.la && p.x > 0 && p.x < avantW) p.x *= W / avantW } }
      new ResizeObserver(mesurer).observe(lane); mesurer()
      new IntersectionObserver((e) => { visible = e[0].isIntersecting }).observe(lane)
      this.pause(arret || !!document.querySelector('#jeu iframe'))   // partie deja lancee : il attend
      for (const e of ['pointerdown', 'pointermove', 'wheel', 'scroll', 'keydown', 'touchstart']) addEventListener(e, () => { if (dodo && performance.now() - dodo > 10000) reveil = true }, { passive: true, capture: true })
      F.pret.then(() => { F.a.deco = Ailes.dessiner; avant = performance.now(); requestAnimationFrame(image); vivre() }, () => {})
    },
    // Pendant une partie, il laisse toute la machine au jeu.
    pause(oui) { arret = oui; if (lane) lane.style.visibility = oui ? 'hidden' : '' },
  }
})()
