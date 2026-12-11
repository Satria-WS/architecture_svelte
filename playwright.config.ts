import 'dotenv/config';
import { defineConfig } from '@playwright/test';

export default defineConfig({
	webServer: {
		command:
			'npm run db:migrate && npm run db:seed && npm run db:reset-admin && npm run build && npm run preview',
		port: 4173
	},
	testMatch: '**/*.e2e.{ts,js}'
});
