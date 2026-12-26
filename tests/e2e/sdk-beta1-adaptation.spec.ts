import { expect, test } from '@playwright/test';
import type { ChannelOutput } from '@kodax-space/space-ipc-schema';
import {
  createLocalSdkProvider,
  currentSdkSession,
  launchRealSdkSpace,
  sendSdkPrompt,
  waitSdkIdle,
} from './sdk-provider-fixture.js';

import type { SpaceInstance } from './fixtures.js';
import { readMainProcess } from './helpers/mainProcessRead.js';

test.setTimeout(150_000);

type ForegroundRead = { sessionId: string; retainObservation?: boolean; afterRelease: boolean };
type ForegroundSession = { id: string; live: ChannelOutput<'session.liveSnapshot'> };

async function createForegroundSession(
  space: SpaceInstance,
  prompt: string,
): Promise<ForegroundSession> {
  await sendSdkPrompt(space, prompt);
  const id = await currentSdkSession(space);
  await waitSdkIdle(space, id);
  const live = await space.page.evaluate(
    (sessionId) => window.kodaxSpace!.invoke('session.liveSnapshot', { sessionId }),
    id,
  );
  if (!live.ok) throw new Error(live.error.message);
  return { id, live: live.data };
}

async function selectForegroundSession(space: SpaceInstance, id: string): Promise<void> {
  await space.page.locator(`[data-testid="sidebar-session-row"][data-session-id="${id}"]`).click();
  await expect(space.page.getByTestId('conversation-stream')).toHaveAttribute(
    'data-session-id',
    id,
  );
  await space.page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
}

async function installForegroundReadGate(
  space: SpaceInstance,
  first: ForegroundSession,
  second: ForegroundSession,
  foreground: boolean,
): Promise<void> {
  await space.app.evaluate(
    ({ ipcMain, BrowserWindow }, input) => {
      const requests: ForegroundRead[] = [];
      const control = { requests, release: () => {}, held: false, released: false };
      Reflect.set(globalThis, 'foregroundFlightControl', control);
      ipcMain.removeHandler('session.liveSnapshot');
      ipcMain.handle(
        'session.liveSnapshot',
        (_event, request: Omit<ForegroundRead, 'afterRelease'>) => {
          requests.push({ ...request, afterRelease: control.released });
          const reply = {
            ok: true,
            data: request.sessionId === input.first.id ? input.first.live : input.second.live,
          };
          if (
            request.sessionId === input.first.id &&
            Boolean(request.retainObservation) === input.foreground &&
            !control.held
          ) {
            control.held = true;
            return new Promise((resolve) => {
              control.release = () => {
                control.released = true;
                resolve(reply);
              };
            });
          }
          return reply;
        },
      );
      if (!input.foreground)
        BrowserWindow.getAllWindows()
          .find((window) => window.webContents.getURL().startsWith('app://space/'))!
          .webContents.send('session.liveInvalidated', {
            sessionId: input.first.id,
            runtimeId: input.first.live.cursor.runtimeId,
            reason: 'settings_changed',
            message: 'Controlled background read',
          });
    },
    { first, second, foreground },
  );
}

async function readForegroundRequests(space: SpaceInstance): Promise<ForegroundRead[]> {
  return readMainProcess(space.app, () =>
    space.app.evaluate(
      () => Reflect.get(globalThis, 'foregroundFlightControl').requests as ForegroundRead[],
    ),
  );
}

async function waitForForegroundRead(
  space: SpaceInstance,
  sessionId: string,
  retained: boolean,
  afterRelease = false,
): Promise<void> {
  await expect
    .poll(async () =>
      (await readForegroundRequests(space)).some(
        (request) =>
          request.sessionId === sessionId &&
          Boolean(request.retainObservation) === retained &&
          (!afterRelease || request.afterRelease),
      ),
    )
    .toBe(true);
}

async function releaseForegroundRead(space: SpaceInstance): Promise<void> {
  await space.app.evaluate(() => Reflect.get(globalThis, 'foregroundFlightControl')?.release());
}

for (const foreground of [false, true]) {
  test(`foreground activation survives a slow ${foreground ? 'previous foreground' : 'background'} snapshot`, async () => {
    const provider = await createLocalSdkProvider();
    const { space } = await launchRealSdkSpace(`foreground-flight-${Date.now()}`, provider.url);
    try {
      const first = await createForegroundSession(space, 'FOREGROUND_A');
      await space.page.getByRole('button', { name: 'New session', exact: true }).click();
      const second = await createForegroundSession(space, 'FOREGROUND_B');
      await installForegroundReadGate(space, first, second, foreground);
      if (foreground) await selectForegroundSession(space, first.id);
      await waitForForegroundRead(space, first.id, foreground);
      if (foreground) {
        await selectForegroundSession(space, second.id);
        await waitForForegroundRead(space, second.id, true);
      }
      await selectForegroundSession(space, first.id);
      await expect(space.page.getByTestId('conversation-stream')).toContainText('FOREGROUND_A');
      await releaseForegroundRead(space);
      await waitForForegroundRead(space, first.id, true, true);
    } finally {
      await releaseForegroundRead(space);
      const recorded = await space.app.evaluate(
        () => Reflect.get(globalThis, 'foregroundFlightControl')?.requests ?? [],
      );
      await test.info().attach('foreground-flight-requests.json', {
        body: JSON.stringify(recorded),
        contentType: 'application/json',
      });
      await provider.close();
      await space.close();
    }
  });
}

test('Quick Ask continues in Coder with its original Session and answer after Host promotion', async () => {
  const provider = await createLocalSdkProvider();
  const { space } = await launchRealSdkSpace(`beta1-promotion-${Date.now()}`, provider.url);
  try {
    await space.page.keyboard.press(process.platform === 'darwin' ? 'Meta+k' : 'Control+k');
    const quick = space.page.getByRole('dialog', { name: 'Quick Ask' });
    await space.page.evaluate(() => {
      const probe = window as unknown as { __beta1QuickSessions: string[] };
      probe.__beta1QuickSessions = [];
      // The Quick Ask Session is hidden from the list; its Host product view names it.
      window.kodaxSpace!.on('session.productChanged', (view) => {
        if (!probe.__beta1QuickSessions.includes(view.sessionId))
          probe.__beta1QuickSessions.push(view.sessionId);
      });
    });
    await quick.locator('textarea').fill('BETA1_QUICK_PROMOTION');
    await quick.getByRole('button', { name: 'Ask', exact: true }).click();
    await expect(quick).toContainText('SDK_REPLY:BETA1_QUICK_PROMOTION', { timeout: 30_000 });
    const original = await space.page.evaluate(async () => {
      const listed = await window.kodaxSpace!.invoke('session.list', { surface: 'code' });
      if (!listed.ok) throw new Error(listed.error.message);
      return listed.data.sessions.map((session) => session.sessionId);
    });
    await quick.getByRole('button', { name: /Continue in Coder/ }).click();
    await expect(quick).toHaveCount(0, { timeout: 20_000 });
    const id = await currentSdkSession(space);
    expect(original).not.toContain(id);
    const quickSessionIds = await space.page.evaluate(
      () => (window as unknown as { __beta1QuickSessions: string[] }).__beta1QuickSessions,
    );
    expect(quickSessionIds).toContain(id);
    await expect(space.page.getByTestId('conversation-stream')).toContainText(
      'BETA1_QUICK_PROMOTION',
    );
    await expect(space.page.getByTestId('conversation-stream')).toContainText(
      'SDK_REPLY:BETA1_QUICK_PROMOTION',
    );
    await space.page.reload();
    await space.page
      .getByTestId('sidebar-session-row')
      .filter({ hasText: 'BETA1_QUICK_PROMOTION' })
      .first()
      .click();
    await expect(space.page.getByTestId('conversation-stream')).toContainText(
      'SDK_REPLY:BETA1_QUICK_PROMOTION',
      { timeout: 30_000 },
    );
    expect(await currentSdkSession(space)).toBe(id);
    await space.page.screenshot({ path: test.info().outputPath('promoted-session.png') });
  } finally {
    await provider.close();
    await space.close();
  }
});
