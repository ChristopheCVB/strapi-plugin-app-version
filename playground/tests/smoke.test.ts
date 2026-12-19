import type { Core } from '@strapi/strapi'
import { randomBytes } from 'node:crypto'
import { once } from 'node:events'
import { mkdtemp, rm } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { expect, it, vi } from 'vitest'
import packageJson from '../package.json'

it('serves the built admin and protects the App Version configuration', async () => {
  const appDir = path.resolve(__dirname, '..')
  const directory = await mkdtemp(path.join(tmpdir(), 'app-version-playground-'))
  const secret = () => randomBytes(32).toString('hex')

  let app: Core.Strapi | undefined
  try {
    for (const [key, value] of Object.entries({
      NODE_ENV: 'production',
      STRAPI_TELEMETRY_DISABLED: 'true',
      DATABASE_FILENAME: path.join(directory, 'smoke.db'),
      HOST: '127.0.0.1',
      PORT: '0',
      APP_KEYS: `${secret()},${secret()}`,
      API_TOKEN_SALT: secret(),
      ADMIN_JWT_SECRET: secret(),
      TRANSFER_TOKEN_SALT: secret(),
      ENCRYPTION_KEY: secret(),
    })) {
      vi.stubEnv(key, value)
    }

    const requireFromApp = createRequire(path.join(appDir, 'package.json'))
    const { createStrapi }: typeof import('@strapi/strapi') = requireFromApp('@strapi/strapi')
    app = createStrapi({ appDir, distDir: path.join(appDir, 'dist') })
    await app.load()

    const plugin = app.plugin('app-version')
    expect(plugin.config('version')).toBe(packageJson.version)
    expect(plugin.config('date')).toBe('2026-01-06T12:00:00Z')
    expect(plugin.config('url')).toBe('https://github.com/ChristopheCVB/strapi-plugin-app-version/releases')

    const listening = once(app.server.httpServer, 'listening')
    app.server.listen(0, '127.0.0.1')
    await listening
    const address = app.server.httpServer.address()
    if (!address || typeof address === 'string') throw new Error('Expected the playground to listen on a TCP port')

    const get = (pathname: string) => fetch(`http://127.0.0.1:${address.port}${pathname}`, {
      signal: AbortSignal.timeout(10_000),
    })
    expect((await get('/_health')).status).toBe(204)
    const admin = await get('/admin')
    expect(admin.status).toBe(200)
    expect(await admin.text()).toContain('id="strapi"')
    const favicon = await get('/favicon.ico')
    expect(favicon.status).toBe(200)
    await favicon.arrayBuffer()
    const config = await get('/app-version/config')
    expect(config.status).toBe(401)
    await config.text()
  } finally {
    try {
      await app?.destroy()
    } finally {
      vi.unstubAllEnvs()
      await rm(directory, { recursive: true, force: true })
    }
  }
})
