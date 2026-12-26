import { expect, test } from '@playwright/test';
import path from 'node:path';
import { mkdir } from 'node:fs/promises';
import { launchSpace } from './fixtures.js';
import { useContractProvider } from './sdk-contract-fixture.js';

test('KodaX Coder opens its only workspace and completes a real Host turn', async () => {
  const space = await launchSpace('desktop-code-' + Date.now());
  const { page } = space;
  const provider = await useContractProvider(space);
  try {
    const root = path.join(space.testDataDir, 'work');
    await mkdir(root);
    await page.setViewportSize({ width: 1366, height: 820 });
    await page.evaluate(() => localStorage.setItem('kodax-space.currentSurface', 'partner'));
    await space.seedProject(root);
    await expect(page.getByTestId('coder-workspace')).toBeVisible();
    await expect(page.getByRole('button', { name: /^(Coder|Partner)$/ })).toHaveCount(0);
    await expect(page.getByTestId('environment-hub-button')).toBeVisible();
    const toggle = page.getByTestId('tool-mode-toggle');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('work-mode-selector')).toBeVisible();
    await page.screenshot({ path: test.info().outputPath('workspace.png') });
    const input = page.getByTestId('composer-input');
    await expect(input).toBeEnabled();
    await input.fill('desktop-code-sample');
    await input.press('Enter');
    await expect(page.getByText('CONTRACT_DONE:desktop-code-sample').first()).toBeVisible({
      timeout: 30000,
    });
    await expect(toggle).toBeEnabled();
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');

    await page.screenshot({ path: test.info().outputPath('session.png') });
  } finally {
    await provider.close();
    await space.close();
  }
});
