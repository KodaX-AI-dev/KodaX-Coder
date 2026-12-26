# Standalone Coder acceptance

Use a disposable project with a Git repository and a local test profile.

| Check | Expected result |
| --- | --- |
| Launch with a stale UI preference for the former second surface | The coding workspace opens directly. No product switcher appears. |
| Create two new conversations | Both Coding and Agent can be selected before sending. A started conversation keeps its chosen mode. |
| Toggle Script and cycle permissions | Tool orchestration and permission changes leave the work mode intact. |
| Send a message, reload, and select its history | The same ID, project, answer and tool output return. Foreign workspace sessions stay out of the list. |
| Use Quick Ask and continue in Coder | The original conversation becomes visible without submitting the question again. |
| Open a file, inspect Git changes, use the terminal, and expand the task dock | Each view is reachable. Closing the dock restores the conversation and its draft. |
| Start a local automation, open a wiki, and invoke an extension command | Tasks are scoped to the current project and product. The command requires the configured permissions. |
| Run alongside Space with separate profiles | The windows coexist. Changing a provider or model in Space leaves the Coder profile unchanged. |

Run `npm run build:smoke` and then `npm run e2e:run -- tests/e2e/desktop-product.spec.ts tests/e2e/sdk-work-mode.spec.ts tests/e2e/data-root-change.spec.ts`. The local provider fixture exercises the real Electron and SDK path without a paid model call. For wider coverage run `npm run e2e`.
