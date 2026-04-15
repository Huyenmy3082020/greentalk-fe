import { z } from "zod";

const envSchema = z.object({
  VITE_API_URL: z.string(),
  VITE_DEV: z.coerce.boolean(),
  VITE_ENCRYPT_KEY_PUBLIC_PATH: z.string(),
  VITE_IMAGE_URL: z.string(),
  VITE_URL_UPLOAD_FILE: z.string(),
});

const rawEnv = {
  VITE_API_URL: import.meta.env.VITE_API_URL,
  VITE_DEV: import.meta.env.VITE_DEV,
  VITE_ENCRYPT_KEY_PUBLIC_PATH: import.meta.env.VITE_ENCRYPT_KEY_PUBLIC_PATH,
  VITE_IMAGE_URL: import.meta.env.VITE_IMAGE_URL,
  VITE_URL_UPLOAD_FILE: import.meta.env.VITE_URL_UPLOAD_FILE,
};

export const ENV = {
  ...envSchema.parse(rawEnv),
} satisfies z.infer<typeof envSchema>;
