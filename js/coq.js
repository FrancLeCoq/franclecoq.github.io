// ================================================================
//  Francis se promene en haut de chaque page, de gauche a droite : il
//  marche, il court, il tente de s'envoler... et retombe.
//  Le dessin est anime par puppet.js ; ici, seulement le scenario.
//  Rien ne bouge si le visiteur a demande moins d'animations.
// ================================================================
// Articulations du dessin, reprises de tamagotchi/js/puppet_rigs.js.
var PUPPET_RIGS = { coq_adulte:{src:'img/coq/coq_adulte.png',w:427,h:640,kind:'bird',box:[13,20,376,554],hem:[[0,277],[11,277],[16,343],[24,358],[30,357],[32,350],[35,376],[41,389],[48,396],[55,395],[56,388],[64,396],[72,393],[76,406],[81,406],[92,417],[97,416],[103,423],[111,424],[120,433],[135,463],[150,475],[151,471],[178,471],[179,477],[198,470],[209,456],[216,455],[237,481],[238,471],[267,471],[268,475],[298,455],[307,435],[320,422],[333,416],[336,407],[345,406],[350,398],[358,395],[361,384],[368,378],[372,147],[377,136],[426,136]],legs:[{h:471,a:[163,505],r:[[445,151,178],[459,151,178],[471,151,178],[482,147,181],[492,145,181],[503,144,182],[514,111,210],[524,111,216],[535,111,222],[545,143,222],[556,151,218]]},{h:471,a:[258,500],r:[[445,238,267],[459,238,267],[471,238,267],[481,235,271],[490,237,273],[500,233,285],[510,217,329],[520,216,336],[530,218,336],[539,252,336],[549,290,303]]}],bare:[['img/coq/sans_aile.webp',66,276,156,150],['img/coq/sans_aile_relief.webp',66,276,156,150]],shoulder:[[186,318],[338,312]],neck:[255,310,355,200],split:[145,180,180],tail:[160,310,-0.93,-0.36,120],wing:[140,350,70,70,185,310],beak:[310,205],jaw:[241,304,[186.5,182,180,188],[187.5,193.5,193.5,199],[188.5,196,206.5,200],[191,207,215,203],[200,191,188,197],[205,204,203,201]],brow:[[245,117,30,13]],face:[290,165,90],eyes:[[246,157,20,18],[325,156,15,17]],lid:[163,62,5]} }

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

const Coq = (() => {
  let lane, el, acteur, x = 0, etape = null, suite = [], arret = false, visible = true, avant = 0, attente = 0
  const alea = (a, b) => a + Math.random() * (b - a)
  const taille = () => el.offsetWidth

  function bulle(fr, en, ms) {
    const b = document.createElement('span'); b.className = 'bulle'; b.textContent = dit(fr, en)
    el.append(b); setTimeout(() => b.remove(), ms)
  }
  function semer(classe, n) {
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i'); p.className = classe
      p.style.cssText = `left:${x + taille() * alea(.25, .8)}px;--dx:${alea(-60, 60)}px;--dy:${alea(-46, -8)}px;--r:${alea(-220, 220)}deg;animation-delay:${alea(0, .18)}s`
      lane.append(p); setTimeout(() => p.remove(), 1900)
    }
  }

  // Chaque etape rend true quand elle est finie. dt en secondes, t = temps passe dans l'etape.
  const aller = (jusqu, vitesse) => { let v = 0; return (dt) => {
    v += (vitesse - v) * Math.min(1, dt * 5)
    const d = v * dt; x += d; acteur.walk(d / (acteur.k || .2))
    return x >= jusqu()
  } }
  const geste = (nom, duree, debut) => { let lance = false; return (dt, t) => { if (!lance) { lance = true; acteur.play(nom); debut?.() } return t >= duree } }
  const voler = () => { let lance = false, parti = false, chute = false, vite = 150; return (dt, t) => {
    if (!lance) { lance = true; acteur.play('vol') }
    // Il parcourt 1,37 fois sa vitesse : sur un telephone, il ralentit pour tomber dans l'ecran.
    if (!parti && t >= .95) { parti = true; vite = Math.min(150, Math.max(30, (innerWidth - 125 - x) / 1.37)); semer('plume', 3) }
    // Il avance sur sa lancee, s'arrete en l'air, puis tombe tout droit.
    if (t < .95) return false   // il ouvre ses ailes et prend son élan
    if (t < 2.94) x += (t < 2 ? vite : vite * Math.max(.15, 1 - (t - 2) * 2)) * dt
    else if (!chute) { chute = true; acteur.poke(); semer('plume', 6); semer('poussiere', 7); bulle('Aïe !', 'Ouch!', 1100) }
    return t >= 5
  } }

  function scenario() {
    const W = lane.offsetWidth, p = (f) => () => W * f - taille() / 2
    const envol = alea(.3, .62)
    x = -taille() * 1.3
    const debut = [aller(p(alea(.1, .16)), 62), Math.random() < .5 ? geste('crow', 2.7, () => bulle('Cocorico !', 'Cock-a-doodle-doo!', 2000)) : geste('tilt', 1.7)]
    const essai = (f) => [aller(p(f), W > 700 ? 250 : 170), voler(), geste('shake', 1.1)]
    return Math.random() < .3 && W > 900
      ? [...debut, ...essai(.28), aller(p(.42), 70), ...essai(.66), aller(() => W + taille(), 70)]
      : [...debut, ...essai(envol), aller(p(Math.min(.86, envol + .24)), 58), geste('peck', 2), aller(() => W + taille(), W > 700 ? 230 : 150)]
  }

  function image(now) {
    requestAnimationFrame(image)
    const dt = Math.min(.05, (now - avant) / 1000); avant = now
    acteur.hidden = arret || !visible || attente > 0
    if (arret || !visible) return
    if (attente > 0) { attente -= dt; if (attente <= 0) { suite = scenario(); etape = null; el.style.visibility = 'visible' } return }
    if (!etape) { if (!suite.length) { attente = alea(5, 9); el.style.visibility = 'hidden'; return } etape = { f: suite.shift(), t: 0 } }
    etape.t += dt
    if (etape.f(dt, etape.t)) etape = null
    el.style.transform = `translateX(${x.toFixed(1)}px)`
  }

  return {
    demarrer() {
      if (lane || matchMedia('(prefers-reduced-motion:reduce)').matches) return
      lane = document.createElement('div'); lane.className = 'piste'; lane.setAttribute('aria-hidden', 'true')
      lane.innerHTML = '<div class="coq"><img src="img/coq/coq_adulte.png" alt="" width="427" height="640"></div>'
      document.querySelector('.top').append(lane)
      el = lane.firstChild; el.style.visibility = 'hidden'
      const img = el.firstChild
      arret = !!document.querySelector('#jeu iframe')   // partie deja lancee : il attend
      const partir = () => { acteur = Puppet.attach(img); acteur.deco = Ailes.dessiner; attente = .4; new IntersectionObserver((e) => { visible = e[0].isIntersecting }).observe(lane); avant = performance.now(); requestAnimationFrame(image) }
      img.complete ? partir() : img.addEventListener('load', partir, { once: true })
    },
    // Pendant une partie, il laisse toute la machine au jeu.
    pause(oui) { arret = oui; if (el) el.style.visibility = oui ? 'hidden' : 'visible' },
  }
})()
