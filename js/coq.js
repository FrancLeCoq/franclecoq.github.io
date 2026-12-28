// ================================================================
//  Francis se promene en haut de chaque page, de gauche a droite : il
//  marche, il court, il tente de s'envoler... et retombe.
//  Le dessin est anime par puppet.js ; ici, seulement le scenario.
//  Rien ne bouge si le visiteur a demande moins d'animations.
// ================================================================
// Articulations du dessin, reprises de tamagotchi/js/puppet_rigs.js.
var PUPPET_RIGS = { coq_adulte:{src:'img/coq/coq_adulte.png',w:427,h:640,kind:'bird',box:[13,20,376,554],hem:[[0,277],[11,277],[16,343],[24,358],[30,357],[32,350],[35,376],[41,389],[48,396],[55,395],[56,388],[64,396],[72,393],[76,406],[81,406],[92,417],[97,416],[103,423],[111,424],[120,433],[135,463],[150,475],[151,471],[178,471],[179,477],[198,470],[209,456],[216,455],[237,481],[238,471],[267,471],[268,475],[298,455],[307,435],[320,422],[333,416],[336,407],[345,406],[350,398],[358,395],[361,384],[368,378],[372,147],[377,136],[426,136]],legs:[{h:471,a:[163,505],r:[[445,151,178],[459,151,178],[471,151,178],[482,147,181],[492,145,181],[503,144,182],[514,111,210],[524,111,216],[535,111,222],[545,143,222],[556,151,218]]},{h:471,a:[258,500],r:[[445,238,267],[459,238,267],[471,238,267],[481,235,271],[490,237,273],[500,233,285],[510,217,329],[520,216,336],[530,218,336],[539,252,336],[549,290,303]]}],neck:[255,310,355,200],split:[145,180,180],tail:[160,310,-0.93,-0.36,120],wing:[140,350,70,70,185,310],beak:[310,205],jaw:[241,304,[186.5,182,180,188],[187.5,193.5,193.5,199],[188.5,196,206.5,200],[191,207,215,203],[200,191,188,197],[205,204,203,201]],brow:[[245,117,30,13]],face:[290,165,90],eyes:[[246,157,20,18],[325,156,15,17]],lid:[163,62,5]} }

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
  const voler = () => { let lance = false, chute = false; return (dt, t) => {
    if (!lance) { lance = true; acteur.play('vol'); semer('plume', 3) }
    // Il avance sur sa lancee, s'arrete en l'air, puis tombe tout droit.
    if (t < 1.94) x += (t < 1.1 ? 150 : 150 * Math.max(.15, 1 - (t - 1.1) * 2)) * dt
    else if (!chute) { chute = true; acteur.poke(); semer('plume', 6); semer('poussiere', 7); bulle('Aïe !', 'Ouch!', 1100) }
    return t >= 4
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
      const partir = () => { acteur = Puppet.attach(img); attente = .4; new IntersectionObserver((e) => { visible = e[0].isIntersecting }).observe(lane); avant = performance.now(); requestAnimationFrame(image) }
      img.complete ? partir() : img.addEventListener('load', partir, { once: true })
    },
    // Pendant une partie, il laisse toute la machine au jeu.
    pause(oui) { arret = oui; if (el) el.style.visibility = oui ? 'hidden' : 'visible' },
  }
})()
