// ================================================================
//  Photos et videos du fil d'actu, gardees 72 h sur GitHub.
//  Lance toutes les 10 minutes par .github/workflows/medias.yml, dans le dossier de la branche « medias » :
//    ID-fr.jpg, ID-en.jpg   la photo, titre dans chaque langue (ou l'image de la video)
//    ID.mp4                 la video
//    photos.json            quelle photo du bot a ete copiee : redessinee depuis, elle est reprise
//  La liste vient de site-feed : rien d'adulte n'y passe. Ce qui n'y est plus (72 h, ou actu retiree) est efface.
//    node outils/medias.mjs dossier
// ================================================================
import fs from 'node:fs'
import path from 'node:path'

const FIL = 'https://mubqtnqulpyehkgubhnh.supabase.co/functions/v1/site-feed', dossier = process.argv[2] || '.'
const SURES = /^https:\/\/([\w.-]+\.(telesco\.pe|telegram-cdn\.org|cdn-telegram\.org)|mubqtnqulpyehkgubhnh\.supabase\.co)\//
const VIDEO_MAX = 45 * 1048576   // au-dela, le site propose la video sur Telegram

const hex = (b) => Buffer.from(b.subarray(0, 12)).toString('hex')
const estPhoto = (b) => /^(ffd8ff|89504e47|52494646.{8}57454250)/.test(hex(b)), estVideo = (b) => hex(b).slice(8, 16) === '66747970'   // JPEG, PNG, WebP ; « ftyp »
async function lire(url, bonne, max) {
  if (!SURES.test(url || '')) return null
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(60000) })
    if (!r.ok || Number(r.headers.get('content-length')) > max) { await r.body?.cancel(); return null }
    const b = new Uint8Array(await r.arrayBuffer())
    return b.length <= max && bonne(b) ? b : null
  } catch { return null }
}

const rep = await fetch(FIL, { signal: AbortSignal.timeout(30000) })
if (!rep.ok) { console.log('fil injoignable', rep.status, ': rien ne bouge'); process.exit(0) }
const { items } = await rep.json(), voulus = new Set()
const INDEX = path.join(dossier, 'photos.json'), copiees = fs.existsSync(INDEX) ? JSON.parse(fs.readFileSync(INDEX, 'utf8')) : {}
const numero = (url) => url?.includes('/threads/photo.jpg?') ? new URL(url).searchParams.get('f') : ''   // une adresse de Telegram change sans que l'image change
let neufs = 0, rates = 0
for (const i of items.filter((x) => Number.isInteger(x.id) && x.media && x.rubrique !== 'golden')) {
  const lots = [[i.id + '-fr.jpg', i.photo?.fr, estPhoto, 1e7], [i.id + '-en.jpg', i.photo?.en, estPhoto, 1e7], ...(i.media === 'video' ? [[i.id + '.mp4', i.video, estVideo, VIDEO_MAX]] : [])]
  const vus = new Map()
  for (const [nom, url, bonne, max] of lots) {
    voulus.add(nom)
    const f = path.join(dossier, nom)
    const n = numero(url)
    if (fs.existsSync(f) && (!n || copiees[nom] === n)) continue
    if (!vus.has(url)) vus.set(url, await lire(url, bonne, max))
    const b = vus.get(url)
    if (b) { fs.writeFileSync(f, b); neufs++; if (n) copiees[nom] = n } else { rates++; console.log('pas copie :', nom) }
  }
}
let effaces = 0
for (const f of fs.readdirSync(dossier)) if (/^\d+(-fr|-en)?\.(jpg|mp4)$/.test(f) && !voulus.has(f)) { fs.unlinkSync(path.join(dossier, f)); effaces++ }
fs.writeFileSync(INDEX, JSON.stringify(Object.fromEntries(Object.entries(copiees).filter(([nom]) => voulus.has(nom)).sort()), null, 1))
console.log(items.length + ' actus,', neufs, 'nouveaux fichiers,', effaces, 'effaces,', rates, 'a reprendre')
