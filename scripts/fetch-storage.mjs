// Télécharge les fichiers Firebase Storage référencés dans la base, en gardant l'arborescence.
// Usage : node scripts/fetch-storage.mjs <dossier-sortie> [sauvegarde.json.gz] [--list]
//   sans sauvegarde : lit les parties publiques de la base (app, site/contents)
//   --list : affiche les fichiers trouvés sans rien télécharger
// À lancer une fois le projet passé en Blaze : sur Spark, Google répond 402.
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises'
import { dirname, resolve, sep } from 'node:path'
import { gunzipSync } from 'node:zlib'

const args = process.argv.slice(2)
const list = args.includes('--list')
const [outDir, backup] = args.filter((a) => a !== '--list')
if (!outDir) {
  console.error('Usage : node scripts/fetch-storage.mjs <dossier-sortie> [sauvegarde.json.gz] [--list]')
  process.exit(2)
}

const DB = 'https://patrimoine-pontault-combault.firebaseio.com'

async function loadText() {
  if (backup) {
    const buf = await readFile(backup)
    return (backup.endsWith('.gz') ? gunzipSync(buf) : buf).toString()
  }
  const parts = await Promise.all(['app', 'site/contents'].map(async (p) => {
    const r = await fetch(`${DB}/${p}.json`)
    if (!r.ok) throw new Error(`${p} : HTTP ${r.status}`)
    return r.text()
  }))
  return parts.join('\n')
}

const text = (await loadText()).replaceAll('\\u0026', '&').replaceAll('\\/', '/')
const urls = [...new Set(text.match(/https:\/\/firebasestorage\.googleapis\.com\/v0\/b\/[^"\\\s]+/g) ?? [])]

// Une même clé de stockage peut apparaître avec plusieurs jetons : on ne télécharge qu'une fois.
const files = new Map()
for (const url of urls) {
  const m = url.match(/\/v0\/b\/[^/]+\/o\/([^?]+)/)
  if (m) files.set(decodeURIComponent(m[1]), url)
}

const root = resolve(outDir)
let ok = 0, skipped = 0, failed = 0
for (const [path, url] of files) {
  const target = resolve(root, path)
  if (!target.startsWith(root + sep)) { console.error(`REFUSÉ (chemin hors dossier) : ${path}`); failed++; continue }
  if (list) { console.log(path); continue }
  if (await stat(target).then(() => true, () => false)) { skipped++; continue }
  const r = await fetch(url)
  if (!r.ok) { console.error(`ÉCHEC HTTP ${r.status} : ${path}`); failed++; continue }
  await mkdir(dirname(target), { recursive: true })
  await writeFile(target, Buffer.from(await r.arrayBuffer()))
  ok++
}

console.log(`${files.size} fichiers référencés${list ? '' : ` : ${ok} téléchargés, ${skipped} déjà présents, ${failed} en échec`}`)
process.exit(failed ? 1 : 0)
