# Desktop architecture

| Location | Responsibility |
| --- | --- |
| `apps/desktop/renderer/src` | React shell, project and session navigation, transcript, composer, task dock, settings and previews |
| `apps/desktop/electron` | Main process, preload, IPC handlers, desktop services, project and file access |
| `apps/desktop/electron/kodax` | Profile resolution, session lifecycle and adapter to the public KodaX Runtime Host |
| `packages/space-ipc-schema` | Typed, validated requests, responses and push events |
| `packages/space-ui-kit` | Shared renderer primitives |
| `resources` and `extensions` | Verified built-in Skills and sample declarative extensions |
| `tests/e2e` and `scripts` | Electron acceptance tests, builds, packaging and release checks |

## A turn through the application

1. The main process resolves the data root before importing profile-dependent SDK modules. It connects to the Host scoped to that profile.
2. The renderer submits a typed request through preload. The main process validates the project and session scope and prepares allowed attachments.
3. The Host owns the session, accepts the input and coordinates tool and permission requests. The renderer consumes projected events, and reads canonical history on reconnect.
4. The task dock presents live state and lets the user review changes and outputs. UI navigation does not change the current work mode.

The single desktop surface uses the existing `code` session tag. Coding and Agent are work modes inside that surface. Tool orchestration and permission settings are separate choices. New sessions cannot target the old second surface.

## Compatibility

The inherited `@kodax-space/*` workspace names, `window.kodaxSpace` bridge, `space.*` extension contracts and `space/` storage names remain for interoperability. The application uses its own Electron identity, updater repository, packaging names and settings pointer. A sibling KodaX Space checkout is unnecessary.

The standalone source starts from [the upstream snapshot](https://github.com/KodaX-AI-dev/KodaX-Space/commit/2defc72a). Decisions and previous release history before the split are maintained upstream.
