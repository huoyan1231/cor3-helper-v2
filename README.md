# COR3 Helper 2.0 — Salta Fork

**English** · [简体中文](./README.zh-CN.md)

A Chrome/Firefox extension for [cor3.gg](https://cor3.gg) that monitors markets, jobs, expeditions, daily ops, inventory and loadout, and provides optional automation.

This branch (`v2`) contains the **2.0 release line**. It is not the stable v1 extension.

> **Personal fork:** [SaltApocalypse/cor3-helper](https://github.com/SaltApocalypse/cor3-helper), based on [Femtoce11/cor3-helper](https://github.com/Femtoce11/cor3-helper). This is not an official upstream release.
>
> - Fork releases: <https://github.com/SaltApocalypse/cor3-helper/releases>
> - Upstream project: <https://github.com/Femtoce11/cor3-helper>

## Status

- Version: `package.json` `version` + `cor3Fork.releaseLabel`
- Branch: `v2`
- Architecture: typed, layered 2.0 rewrite (domain / application / infrastructure / contexts)
- Build output: `dist/` (Chrome MV3) and `dist-firefox/` (Firefox MV3)
- Verification: typecheck, lint, Vitest (173 files / 1478 tests) and build pass at `2.6.0`; CI runs the same checks on pull requests
- Known gaps: the static catalog artifact still needs a real module dump, and background/content/portal plus UI rendering tests remain incomplete; see [feature inventory](./docs/architecture/cor3-helper-2.0-feature-inventory-and-tech-debt.md)

## Requirements

- Node.js 24+
- npm 11+
- Chrome 120+ (Chromium; native side panel supported)
- Firefox 121+ (the side panel falls back to a detached window because Firefox has no `chrome.sidePanel` API)

## Build

```bash
npm install
npm run build          # -> dist/ and dist-firefox/
npm run build:chrome   # -> dist/ only
npm run build:firefox  # -> dist-firefox/ only
```

Load the extension:

- Chrome: open `chrome://extensions`, enable **Developer mode**, choose **Load unpacked** and select `dist/`.
- Firefox: open `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on** and select `dist-firefox/manifest.json`.

Then open <https://cor3.gg>.

Minified build:

```bash
npm run build:min
```

## Release

Releases are tag-driven. GitHub Actions publishes `COR3 Helper <version>.zip` for Chrome and a signed `COR3 Helper Firefox <version>.xpi` for Firefox. The Firefox build declares `browser_specific_settings.gecko.update_url`, and each release publishes `firefox-updates.json` with the signed XPI URL and SHA256 hash so Firefox can self-update from GitHub. AMO version numbers are unique, so bump to a fresh version for every release. Manual runs can enable `use_latest_commit` to build the latest selected branch commit while still publishing under the requested tag, or enable `skip_firefox_submit` to skip the Firefox signing, update manifest and attachment entirely and publish only the Chrome ZIP (push-tag releases always sign and publish Firefox).

```bash
npm run bump -- 2.1.0
git push origin v2
git push origin v2.1.0
```

Prefer `npm run bump` so semantic version, versionCode, `update.json`, build, commit and tag stay in sync. The tag must equal `v<version>`. Chrome keeps the stable extension key. Firefox uses `browser_specific_settings.gecko.id` with `strict_min_version: 121.0` and requires repository secrets `AMO_API_KEY` / `AMO_API_SECRET` for signing; without them the release fails before signing.

## Scripts

| Command | Purpose |
|---|---|
| `npm run build` | Build Chrome (`dist/`) and Firefox (`dist-firefox/`) |
| `npm run build:min` | Minified build |
| `npm run typecheck` | Strict TypeScript check |
| `npm run lint` | oxlint over `src/` |
| `npm test` | Vitest unit tests |
| `npm run format` | Format source with Prettier |
| `npm run clean` | Remove `dist/`, `dist-firefox/` and `dist-tools/` |
| `npm run catalog` | Build/validate the static item catalog CLI |
| `npm run community:validate` | Validate `community/registry.json` |
| `npm run community:test` | Run the Community registry CLI tests |

## Project structure

```
src/
  kernel/          Result, IDs, clocks, shared primitives
  contracts/       Zod boundary schemas (bridge, storage, game, tab)
  domains/         Pure domain model and rules
  application/     Use cases and ports
  infrastructure/  Chrome, storage, WebSocket and logging adapters
  contexts/        background, content, main-world, popup, sidepanel, devtools
  ui/              Preact components, hooks, view models, i18n
  html/            Popup / side panel / DevTools HTML and CSS
  tools/           Catalog CLI and developer tooling
build.js           esbuild build script
manifest.json      Manifest V3 source (version injected at build time)
```

`dist/` is generated and ignored by git.

## Documentation

- [Architecture](./ARCHITECTURE.md)
- [Module status](./MODULES.md)
- [Architecture decision record](./docs/architecture/cor3-helper-2.0-architecture-decision-record.md)
- [Architecture audit](./docs/architecture/cor3-helper-2.0-architecture-audit.md)
- [Feature inventory and technical debt](./docs/architecture/cor3-helper-2.0-feature-inventory-and-tech-debt.md)
- [H8 background decomposition design](./docs/architecture/cor3-helper-2.0-h8-background-decomposition-design.md)
- [Settings sync assessment](./docs/architecture/cor3-helper-2.0-settings-sync-assessment.md)
- [Static catalog generation](./catalog/README.md)
- [Community fork directory](./community/README.md)
- [Security notes](./docs/security.md)

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) and [AGENTS.md](./AGENTS.md) for the project rules, module boundaries and definition of done.

## Disclaimer

This extension is not affiliated with, partnered with, or endorsed by cor3.gg, Fragmentary Order, or Rant Gaming Studios.

Automation may be detectable by the game's developers and could put your account at risk. Understand what a feature does before enabling it. The authors assume no liability for consequences of use.

## License

See [LICENSE](./LICENSE).
