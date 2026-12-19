import app, { bootstrap } from '../src/index'

let readyPromise: Promise<void> | null = null

export default async function handler(req: any, res: any) {
  if (!readyPromise) {
    readyPromise = bootstrap().catch((err) => {
      console.error('Serverless bootstrap warning:', err.message)
    })
  }
  await readyPromise
  return app(req, res)
}
