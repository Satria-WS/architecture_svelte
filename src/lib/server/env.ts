import { z } from 'zod';

const envSchema = z.object({
	DATABASE_URL: z.string().min(1, 'DATABASE_URL wajib diisi').optional(),
	NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
	ADMIN_EMAIL: z.string().email().optional(),
	ADMIN_PASSWORD: z.string().min(12).optional()
});

const parsed = envSchema.parse(process.env);

export const env = {
	...parsed,
	DATABASE_URL: parsed.DATABASE_URL ?? 'data/app.sqlite'
};
