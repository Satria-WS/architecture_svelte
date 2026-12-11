import { z } from 'zod';

const envSchema = z.object({
	DATABASE_URL: z.string().min(1, 'DATABASE_URL wajib diisi').default('data/app.sqlite')
});

export const env = envSchema.parse(process.env);
