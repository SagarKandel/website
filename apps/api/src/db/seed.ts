import bcrypt from 'bcryptjs'
import { newId, store } from './store'

async function main() {
  const email = (process.env.ADMIN_EMAIL || 'admin@sagarkandel.com').trim().toLowerCase()
  const password = process.env.ADMIN_PASSWORD?.trim()

  if (!password || password.length < 10) {
    throw new Error('Set ADMIN_PASSWORD (at least 10 characters) before running db:seed.')
  }

  const authDoc = await store.getAuth()
  const existing = authDoc.admins.find((a) => a.email === email)
  if (!existing) {
    authDoc.admins.push({
      id: newId('adm'),
      email,
      passwordHash: await bcrypt.hash(password, 12),
      createdAt: new Date().toISOString(),
      lastLoginAt: null,
    })
    await store.saveAuth(authDoc)
  }

  await store.seedDefaults(false)
  console.log(`Seed complete (${store.driver}): admin verified for ${email} and default portfolio content ensured.`)
}

main().catch((err) => {
  console.error('Seed failed:', err.message)
  process.exit(1)
})
