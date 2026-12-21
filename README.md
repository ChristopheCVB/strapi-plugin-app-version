<div align="center" width="150px">
  <img style="width: 150px; height: auto;" src="assets/logo.png" alt="Logo - Strapi Plugin App Version" />
</div>
<div align="center">
  <h1>Strapi v5 - Plugin App Version</h1>
  <p>Strapi Plugin that displays your app version in the Strapi settings</p>
  <a href="https://www.npmjs.org/package/strapi-plugin-app-version">
    <img alt="GitHub package.json version" src="https://img.shields.io/github/package-json/v/ChristopheCVB/strapi-plugin-app-version?label=npm&logo=npm">
  </a>
  <a href="https://www.npmjs.org/package/strapi-plugin-app-version">
    <img src="https://img.shields.io/npm/dm/strapi-plugin-app-version.svg" alt="Monthly download on NPM" />
  </a>
</div>

---

<div style="margin: 20px 0" align="center">
  <img style="width: 100%; height: auto;" src="assets/preview.png" alt="UI preview" />
</div>

App Version is a plugin for [Strapi v5](https://github.com/strapi/strapi) that shows the host application’s configured version under **Settings → App Version**. The settings page also displays a date and a **More information** link when the host supplies them.

The plugin requires Node.js 22.0.0 or later. Your Strapi application's dependencies may require a newer Node.js version.

## Configuration

Set the plugin options under `app-version.config` in the host application’s `config/plugins.ts`.

| Option | Value |
| --- | --- |
| `version` | A non-empty string identifying the host application’s version. Defaults to `unknown`. |
| `date` | Optional ISO datetime, such as `2026-01-06T12:00:00Z`. The settings page formats it using the browser’s locale. |
| `url` | Optional URL for the **More information** link. |

This example passes the host application’s `package.json` version explicitly.

```typescript
// config/plugins.ts
import packageJson from '../package.json'

export default () => ({
  'app-version': {
    enabled: true,
    config: {
      version: packageJson.version,
    },
  }
})
```

## API

The plugin registers a read-only `GET /config` route in both the admin and Content API. Both return `version` and any configured `date` and `url`. The settings page calls the authenticated admin route. The Content API route uses the host’s Strapi Content API settings.

## Development

Install [mise](https://mise.jdx.dev/) and activate it in your shell, then run:

```sh
mise trust
mise install
pnpm install --frozen-lockfile
```

Development and CI use Node.js 22.24.0. Mise reads this pin from `devEngines.runtime` in `package.json` and enables Corepack, which selects the pinned pnpm version. Undici in the repository's locked Strapi 5.66.0 dependency tree requires Node.js 22.19.0 or later.

The repository includes a private [Strapi playground](playground/README.md) with SQLite and the local plugin. After the one-time setup, run `pnpm playground:dev` and open <http://127.0.0.1:1337/admin> to check **Settings → App Version**.

```sh
pnpm typecheck:front
pnpm typecheck:back
pnpm lint
pnpm test --run
pnpm build
pnpm verify
```

Pull requests and releases run the same CI. After setup, typechecking, lint, and tests run in parallel. The build job then builds and verifies the plugin and uses that build to build, typecheck, and smoke-test the playground. The `ci / validate` check reports the result of every CI job and passes only when they all succeed.

Publishing a tagged GitHub release runs CI before a separate npm publishing job. That job uses the shared setup with the mise and pnpm store caches disabled, builds and verifies the package, and publishes to the npm registry through OIDC trusted publishing.
