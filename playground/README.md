# App Version playground

The playground is a private Strapi app that uses the local plugin through the pnpm workspace. It shares the root lockfile and uses SQLite.

## First launch

Complete the [repository setup](../README.md#development) and copy the environment template from the repository root.

```sh
cp playground/.env.example playground/.env
```

In `playground/.env`, replace each placeholder with a separate random value, including the two comma-separated values in `APP_KEYS`. Generate each value with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.

```sh
pnpm playground:dev
```

Open <http://127.0.0.1:1337/admin>, register a local admin account, and go to **Settings → App Version**. The page shows the playground's package version, a sample date formatted in your browser's locale, and a **More information** link to the plugin's releases. Edit [the plugin configuration](config/plugins.ts) to try different values.

The development command rebuilds the plugin and restarts Strapi when plugin sources change. SQLite stores the local admin account in `playground/.tmp/data.db` by default.

## Checks

```sh
pnpm playground:build
pnpm typecheck:playground
pnpm playground:smoke
```

The smoke test boots the built app with generated secrets and a temporary SQLite database. It checks the plugin configuration, HTTP health, admin HTML, and the admin config route's authentication requirement. Use `pnpm playground:start` to serve an existing build locally.
