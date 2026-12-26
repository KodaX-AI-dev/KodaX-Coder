<p align="center"><img src="resources/icon.png" alt="" width="88"></p>

<h1 align="center">KodaX Coder</h1>

<p align="center">
  A desktop workspace for coding agents on Windows, macOS and Linux.<br>
  <a href="README_CN.md">简体中文</a> · <a href="docs/USAGE.md">Setup and profiles</a> ·
  <a href="CONTRIBUTING.md">Contributing</a> · <a href="LICENSE">KAI-FCL 1.1</a>
</p>

Open a repository, ask the agent to investigate a failure, follow the commands it runs, and review the resulting diff in one window. KodaX Coder is the standalone desktop application derived from the coding workspace in [KodaX Space](https://github.com/KodaX-AI-dev/KodaX-Space). It uses the public KodaX SDK and runs without a Space checkout or a separate CLI installation.

![KodaX Coder with project navigation, usage overview and the Coding, Agent and Script controls](docs/media/workspace.png)

_The screenshot uses an isolated project and a local test provider._

## Run from source

Use Node.js 22.12 or later and npm. The tested Node version is recorded in [`.nvmrc`](.nvmrc). Native modules may need Python and a C++ build toolchain.

```sh
git clone https://github.com/KodaX-AI-dev/KodaX-Coder.git
cd KodaX-Coder
npm ci --include=dev
npm run dev
```

1. Open **Settings** and choose a provider and model. If you already use KodaX, check the selected profile before changing credentials.
2. Open a project. Choose **Coding** or **Agent** before the first run. **Script** controls tool orchestration independently.
3. Start with **Plan** to investigate a change. Inspect the plan, select the appropriate execution permissions, and review the changes and test results before committing.

## Work in a repository

| Task | Where to start |
| --- | --- |
| Understand a codebase | Explore files, attach context with `@`, read project instructions and search conversation history. |
| Implement and verify | Run tools, follow shell output and background tasks, inspect Git status and diffs, and review generated files. |
| Keep a long task manageable | Queue follow-ups, answer permission prompts, inspect subtasks, rewind a turn or fork a conversation. |
| Switch between projects | Use the project sidebar, restore previous sessions or promote a Quick Ask conversation with its history intact. |
| Reuse a process | Configure MCP, Skills, local knowledge bases, workflows, extensions and scheduled automations. |

## Local data

Coder keeps the existing KodaX profile convention. By default the SDK reads `~/.kodax` and desktop state lives in `~/.kodax/space`. The historical subdirectory name preserves existing project lists and preferences. An absolute `KODAX_HOME` selects another profile unless a location was saved in Coder's settings. A separate KodaX Space installation uses its own profile after the split.

Model requests go to the provider you select. Review the project, attached files, tool permissions and provider before submitting sensitive content. See [setup, data locations and troubleshooting](docs/USAGE.md).

## Development

```sh
npx playwright install chromium
npm run typecheck
npm run lint
npm test
npm run build:smoke
npm run e2e:run -- tests/e2e/desktop-product.spec.ts
```

The [architecture guide](docs/ARCHITECTURE.md) describes the Electron boundary, runtime and project layout. The [desktop checklist](docs/test-guides/DESKTOP.md) covers session continuity, tools, extensions and profile isolation. See [CHANGELOG.md](CHANGELOG.md) for the extraction baseline.

## License

KodaX Coder uses the same source-available **KodaX-AI Fair Core License 1.1** as KodaX Space. Read [LICENSE](LICENSE) for permitted uses and commercial terms and [NOTICE](NOTICE) for attribution.
