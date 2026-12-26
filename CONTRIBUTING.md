# Contributing to KodaX Coder

Read the [license](LICENSE) and [architecture guide](docs/ARCHITECTURE.md). Start from a clean install with the Node version in `.nvmrc` and `npm ci --include=dev`. For browser tests run `npx playwright install chromium`.

Add a focused failing test first. Keep tests beside the implementation and Electron scenarios in `tests/e2e`. Treat the IPC schema as a shared contract between the main process, preload and renderer. Use public SDK entry points and keep the desktop build independent of sibling repositories.

Before submitting changes, run `npm run typecheck`, `npm run lint`, `npm test` and `npm run build:smoke`. Run affected scenarios using `npm run e2e:run -- tests/e2e/desktop-product.spec.ts` or use `npm run e2e` for the full suite. Keep SDK profiles, provider credentials and local build artifacts out of commits.

For packaging on the target OS, use `npm run build:win`, `npm run build:mac` or `npm run build:linux`. Output goes to `out/`. Check the package with `npm run smoke:pack` before distributing it. Release publication is a separate maintainer action.
