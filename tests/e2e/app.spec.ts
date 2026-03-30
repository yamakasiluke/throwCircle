import { expect, test } from '@playwright/test';

test.describe('cozy animal ring toss', () => {
  test('boots without runtime errors and shows the main HUD', async ({ page }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];

    page.on('pageerror', (error) => {
      pageErrors.push(error.message);
    });

    page.on('console', (message) => {
      if (message.type() === 'error') {
        consoleErrors.push(message.text());
      }
    });

    await page.goto('/');
    await page.waitForTimeout(1500);

    if (pageErrors.length > 0 || consoleErrors.length > 0) {
      const bodyText = await page.locator('body').innerText();
      throw new Error(
        [
          `Page errors: ${JSON.stringify(pageErrors)}`,
          `Console errors: ${JSON.stringify(consoleErrors)}`,
          `Body text: ${JSON.stringify(bodyText)}`
        ].join('\n')
      );
    }

    await expect(page.getByTestId('hud')).toBeVisible();
    await expect(page.getByText('Cozy Animal Ring Toss')).toBeVisible();
    await expect(page.getByTestId('score-value')).toHaveText('0');
    await expect(page.getByTestId('rings-value')).toHaveText('7/7');
    await expect(page.getByTestId('build-badge')).toHaveText('mobile-safe-v1');
    await expect(page.getByTestId('round-message')).toContainText(
      'Flick a ring toward a pet to start the fair game.'
    );
    await expect
      .poll(async () => pageErrors.filter((entry) => !entry.includes('WebGL')))
      .toEqual([]);
    await expect
      .poll(async () =>
        consoleErrors.filter(
          (entry) =>
            !entry.includes('WebGL') &&
            !entry.includes('favicon') &&
            !entry.includes('Failed to load resource') &&
            !entry.includes('404')
        )
      )
      .toEqual([]);

    const canvasCount = await page.getByTestId('game-canvas').count();
    const fallbackCount = await page.getByTestId('webgl-fallback').count();
    expect(canvasCount + fallbackCount).toBeGreaterThan(0);
  });
});
