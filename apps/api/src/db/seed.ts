import bcrypt from 'bcryptjs'
import { prisma } from './prisma'
import { seedDefaultContent } from './defaults'

async function main() {
  const email = (process.env.ADMIN_EMAIL || 'admin@sagarkandel.com').trim().toLowerCase()
  const password = process.env.ADMIN_PASSWORD?.trim()

  if (!password || password.length < 10) {
    throw new Error('Set ADMIN_PASSWORD (at least 10 characters) in your environment before running db:seed.')
  }

  const hash = await bcrypt.hash(password, 12)

  await prisma.admin.upsert({
    where: { email },
    update: {},
    create: {
      email,
      passwordHash: hash,
    },
  })

  await seedDefaultContent(false)
  console.log(`Seed complete: admin verified for ${email} and default portfolio content ensured.`)
}

main()
  .catch((err) => {
    console.error('Seed failed:', err.message)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
