# Running KodaX Coder

Use `npm ci --include=dev` from the repository root. The lockfile pins the published SDK. The development command `npm run dev` starts Vite and the Electron main process. Coder uses port 5174 so it can run alongside Space on port 5173. Set `KODAX_CODER_DEV_PORT` to select a different local port. A C++ compiler, Python and platform build tools may be needed for SQLite and terminal bindings. On Windows, install the Desktop development with C++ workload from Visual Studio Build Tools. On macOS, install the Xcode command line tools.

## Choose a profile

| Scope | Default location | Contents |
| --- | --- | --- |
| KodaX profile | `~/.kodax` | Providers, models, SDK sessions and runtime state |
| Desktop | `~/.kodax/space` | Project list, preferences, desktop state and automation database |
| Integrations | `~/.kodax/integrations` | User MCP servers and SDK extension declarations |
| Project | `<project>/.kodax` | Project-specific integrations and Skills |
| Working files | `~/kodax_workspace` | Initial workspace when a project has not been selected |

An explicit location selected in **Settings → General** takes precedence over the absolute `KODAX_HOME` environment variable. The variable names the data root itself. The desktop's location pointer belongs to KodaX Coder. If the earlier desktop used a non-default location saved only in its settings, select that directory explicitly in Coder to reuse its coding history.

To try Coder against a disposable profile, start a new shell in the checkout and choose a new path.

```powershell
$env:KODAX_HOME = Join-Path $env:TEMP "kodax-coder-demo"
npm run dev
```

```sh
KODAX_HOME="$(mktemp -d)" npm run dev
```

Use **Settings → General** to verify the resolved location. Changes to shared provider settings can affect the CLI when both point to the same profile. Private credentials can also use OS credential storage. Use an isolated test profile for automated acceptance. Never commit profiles or traces with private data.

## First task

1. Configure the provider and model under **Settings**. Open a folder you trust.
2. Choose **Coding** for code work or **Agent** for general tool use. The first run locks that choice for the conversation. `/work-mode` reports the current selection. Toggle Script separately with `/script on` and `/script off` when idle.
3. Select permissions separately. Use **Plan** when reviewing unfamiliar code. **Full access** allows direct execution on the host.
4. Ask for a focused change and how it will be verified. Open the right sidebar to follow the run, inspect changes, and open files or generated artifacts.
5. Continue the same session after a restart, or fork from an earlier turn to explore another approach.

## Troubleshooting

- **No previous sessions** — Confirm both the selected project and the resolved data directory. The list includes coding and compatible untagged sessions. Sessions from the other desktop workspace stay separate.
- **Native module ABI mismatch** — Run the test or build entry point again. Node.js and Electron can require different SQLite binaries. Finish one suite before starting the other in the same checkout.
- **Blank provider list or failed requests** — Check the configured provider, endpoint, credentials and model in Settings. The built-in runtime diagnostics show connection status.
- **Electron download failure** — The repository includes mirror defaults in `.npmrc`. Override them in your shell if your network requires a different source.
