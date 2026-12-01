// Emulator seed: public prod data (app/, site/contents) plus local test accounts.
// Never copies site/users or site/documents (personal data).
const fs = require('fs')
const path = require('path')

const PROD = 'https://patrimoine-pontault-combault.firebaseio.com'
const NS = 'patrimoine-pontault-combault'
const out = path.resolve(process.argv[2] || 'emulator-data')

// Local-only test accounts (emulator only, never valid in prod)
const ADMIN = { uid: 'local-admin', email: 'contact@pontault-combault-patrimoine.fr', password: 'admin-local' }
const MEMBER = { uid: 'local-member', email: 'adherent@example.test', password: 'adherent-local' }

async function fetchJson(p) {
  const res = await fetch(`${PROD}/${p}.json`)
  if (!res.ok) throw new Error(`${p}: HTTP ${res.status}`)
  return res.json()
}

const account = ({ uid, email, password }) => ({
  localId: uid,
  email,
  emailVerified: true,
  salt: 'fakeSalt' + uid,
  passwordHash: `fakeHash:salt=fakeSalt${uid}:password=${password}`,
  providerUserInfo: [{ providerId: 'password', email, federatedId: email, rawId: email }],
  createdAt: String(Date.now()),
  lastLoginAt: String(Date.now()),
})

async function main() {
  let app = {}
  let contents = {}
  try {
    ;[app, contents] = await Promise.all([fetchJson('app'), fetchJson('site/contents')])
  } catch (e) {
    console.warn(`Prod data unavailable (${e.message}), seeding an empty database.`)
  }

  const db = {
    app: app || {},
    site: {
      contents: contents || {},
      users: {
        [MEMBER.uid]: {
          firstName: 'Adhérent', lastName: 'Test', email: MEMBER.email,
          address: '1 rue du Test', cp: '77340', city: 'Pontault-Combault', hasAccess: true,
        },
      },
      documents: {},
    },
  }

  const write = (p, data) => {
    fs.mkdirSync(path.dirname(path.join(out, p)), { recursive: true })
    fs.writeFileSync(path.join(out, p), JSON.stringify(data))
  }
  write(`database_export/${NS}.json`, db)
  write('auth_export/accounts.json', {
    kind: 'identitytoolkit#DownloadAccountResponse',
    users: [account(ADMIN), account(MEMBER)],
  })
  write('auth_export/config.json', { signIn: { allowDuplicateEmails: false } })
  write('firebase-export-metadata.json', {
    version: '13.0.0',
    database: { version: '13.0.0', path: 'database_export' },
    auth: { version: '13.0.0', path: 'auth_export' },
  })
  console.log(`Seed written to ${out}`)
}

main().catch((e) => { console.error(e); process.exit(1) })
