import { expect, test } from '@playwright/test';

test('creates, reads, updates, and deletes a task', async ({ page }) => {
	const title = `Playwright task ${Date.now()}`;
	const updatedTitle = `${title} updated`;
	await page.goto('/tasks/new');
	await page.getByLabel('Judul').fill(title);
	await page.getByLabel('Deskripsi').fill('Created by Playwright');
	await page.getByLabel('Status').selectOption('todo');
	await page.getByRole('button', { name: 'Buat tugas' }).click();

	await expect(page).toHaveURL(/\/tasks$/);
	await expect(page.getByRole('link', { name: title })).toBeVisible();

	await page.getByRole('link', { name: title }).click();
	await expect(page).toHaveURL(/\/tasks\/\d+$/);
	await page.getByLabel('Judul').fill(updatedTitle);
	await page.getByLabel('Status').selectOption('done');
	await page.getByRole('button', { name: 'Perbarui tugas' }).click();
	await expect(page.getByText(updatedTitle)).toBeVisible();

	page.once('dialog', (dialog) => dialog.accept());
	await page.getByRole('button', { name: 'Hapus Tugas' }).click();
	await expect(page).toHaveURL(/\/tasks$/);
});

test('supports search and status filters on mobile', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/tasks');
	await expect(page.getByRole('heading', { name: 'Tugas Saya' })).toBeVisible();
	const search = page.getByPlaceholder('Cari tugas...');
	await search.focus();
	await page.keyboard.press('Tab');
	await expect(search).not.toBeFocused();
	expect(
		await page.evaluate(
			() => document.documentElement.scrollWidth <= document.documentElement.clientWidth
		)
	).toBe(true);
	await page.getByPlaceholder('Cari tugas...').fill('nonexistent');
	await expect(page.getByText('No tasks found')).toBeVisible();
});
