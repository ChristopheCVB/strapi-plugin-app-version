import path from 'node:path'
import packageJson from '../package.json'

export default {
  'app-version': {
    enabled: true,
    resolve: path.dirname(require.resolve('strapi-plugin-app-version/package.json')),
    config: {
      version: packageJson.version,
      date: '2026-01-06T12:00:00Z',
      url: 'https://github.com/ChristopheCVB/strapi-plugin-app-version/releases',
    },
  },
}
