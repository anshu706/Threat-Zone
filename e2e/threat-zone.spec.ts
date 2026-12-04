import { expect, test } from '@playwright/test';

test.describe('Threat Zone end-to-end flows', () => {
  test('renders landing page, metadata endpoints, and transitions into dashboard', async ({ page, request }) => {
    const versionRes = await request.get('/version.json');
    expect(versionRes.ok()).toBe(true);
    const versionBody = (await versionRes.json()) as { name: string; version: string };
    expect(versionBody.name).toBe('threat-zone');

    const healthRes = await request.get('/healthz.json');
    expect(healthRes.ok()).toBe(true);

    await page.goto('/?view=dashboard');
    await expect(page.getByText('Scenario & physics input')).toBeVisible();
    await expect(page.getByText('Analytics & guidance')).toBeVisible();

    // Switch consequence models (VCE -> BLEVE -> Jet -> Pool)
    await page.getByRole('button', { name: 'BLEVE', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Thermal', exact: true })).toBeEnabled();

    await page.getByRole('button', { name: 'Jet', exact: true }).click();
    await page.getByRole('button', { name: 'Pool', exact: true }).click();

    // Toggle unit system
    await page.getByRole('button', { name: 'Imperial (US)', exact: true }).click();
    await expect(page.getByText(/\b(psi|ft|mi)\b/).first()).toBeVisible();

    // Open & close System Health Diagnostics modal via Escape
    await page.getByRole('button', { name: 'System health and physics engine status' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();

    // Save & reload scenario in Scenario Library
    await page.getByRole('button', { name: 'Open saved scenarios library' }).click();
    await expect(page.getByText('Saved QRA Scenario Library')).toBeVisible();
    await page.getByRole('button', { name: 'Save current' }).click();
    await expect(page.getByRole('button', { name: 'Load' }).first()).toBeVisible();
    await page.keyboard.press('Escape');

    // Verify Printable PDF Dossier exists in DOM for window.print()
    await expect(page.locator('.tz-print-dossier')).toBeAttached();

    // Navigate back to landing page & open Legal/Model Validation modal from footer
    await page.getByRole('button', { name: 'Back to landing page' }).click();
    await page.getByRole('button', { name: 'Model Validation' }).click();
    await expect(page.getByText('Engineering Validation & Legal Compliance')).toBeVisible();
    await page.keyboard.press('Escape');
  });
});
