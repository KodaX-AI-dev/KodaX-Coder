# KodaX Coder development rules

Read [README.md](README.md), [CONTRIBUTING.md](CONTRIBUTING.md) and the [architecture guide](docs/ARCHITECTURE.md) for project context.

- Prefer focused functions, explicit types and composition. Keep changes small and avoid speculative abstractions.
- Preserve separation between Electron main, preload, renderer and the IPC schema. Keep desktop and SDK imports on their public boundaries.
- Keep the repository independently buildable. Preserve the existing coding session tag, storage paths and compatibility identifiers.
- Write a failing test before changing behavior. Put unit tests next to source and end-to-end tests in `tests/e2e`. Aim for at least 80% coverage. Avoid `__tests__` directories.
- Avoid `any`, circular dependencies, hardcoded credentials, `console.log` and silent error handling.
- Verify affected features with type checks, lint, unit tests, a smoke build and relevant Electron tests. See the [desktop checklist](docs/test-guides/DESKTOP.md).
- Use isolated profiles in tests. Never print or commit credentials.
