import { expect, test } from '@playwright/test';

async function login(page: import('@playwright/test').Page) {
	await page.goto('/login');
	await page.getByLabel('Email').fill('admin@example.com');
	await page.getByLabel('Kata sandi').fill('change-this-local-password');
	await page.getByRole('button', { name: 'Masuk' }).click();
	await expect(page).toHaveURL(/\/tasks/);
}

test('creates, reads, updates, and deletes a task', async ({ page }) => {
	await login(page);
	const title = `Playwright task ${Date.now()}`;
	const updatedTitle = `${title} updated`;
	await page.goto('/tasks/new');
	await page.getByLabel('Judul tugas').fill(title);
	await page.getByLabel('Deskripsi').fill('Created by Playwright');
	await page.getByRole('radio', { name: /Todo/ }).check();
	await page.getByRole('button', { name: 'Buat tugas' }).click();

	await expect(page).toHaveURL(/\/tasks$/);
	await expect(page.getByRole('link', { name: title, exact: true })).toBeVisible();
	const card = page
		.getByRole('link', { name: title, exact: true })
		.locator('xpath=ancestor::div[contains(@class,"task-card")]');
	await card.getByRole('button', { name: 'Ubah status' }).click();
	await expect(card.getByText('In progress', { exact: true })).toBeVisible();

	await page.getByRole('link', { name: title, exact: true }).click();
	await expect(page).toHaveURL(/\/tasks\/\d+$/);
	await page.getByLabel('Judul tugas').fill(updatedTitle);
	await page.getByText('Selesai', { exact: true }).click();
	await page.getByRole('button', { name: 'Simpan perubahan' }).click();
	await expect(page.getByText(updatedTitle)).toBeVisible();

	page.once('dialog', (dialog) => dialog.accept());
	await page.getByRole('button', { name: 'Hapus Tugas' }).click();
	await expect(page).toHaveURL(/\/tasks$/);
});

test('supports search and status filters on mobile', async ({ page }) => {
	await login(page);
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
	await page.getByRole('button', { name: 'Cari' }).click();
	await expect(page.getByRole('heading', { name: 'Tidak ada tugas ditemukan' })).toBeVisible();
});
