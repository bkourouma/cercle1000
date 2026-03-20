import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  AUTH_SECRET: z.string().min(1),
  AUTH_URL: z.string().url(),
  AUTH_TRUST_HOST: z.enum(["true", "false"]).default("true"),
  AUTH_SESSION_MAX_AGE: z.coerce.number().int().positive().default(60 * 60 * 24 * 30),
  EMAIL_FROM: z.string().email(),
  EMAIL_PROVIDER_MODE: z.enum(["log", "provider"]).default("log"),
  EMAIL_PROVIDER_API_KEY: z.string().min(1),
  PAYMENT_PROVIDER_NAME: z.string().min(1),
  PAYMENT_PROVIDER_API_KEY: z.string().min(1),
  PAYMENT_PROVIDER_PUBLIC_KEY: z.string().min(1),
  PAYMENT_PROVIDER_WEBHOOK_SECRET: z.string().min(1),
  REFERRAL_PROGRAM_ENABLED: z.enum(["true", "false"]).default("true"),
  REFERRAL_QUERY_PARAM: z.string().min(1).default("ref"),
  REFERRAL_SHARE_PATH: z.string().min(1).default("/signup"),
  REFERRAL_CODE_LENGTH: z.coerce.number().int().min(6).max(12).default(8),
  OBJECT_STORAGE_BUCKET: z.string().min(1),
  OBJECT_STORAGE_REGION: z.string().min(1),
  OBJECT_STORAGE_ACCESS_KEY: z.string().min(1),
  OBJECT_STORAGE_SECRET_KEY: z.string().min(1),
  OBJECT_STORAGE_BASE_URL: z.string().url(),
  APP_BASE_URL: z.string().url()
});

let cachedEnv: z.infer<typeof envSchema> | undefined;

export function getEnv() {
  if (cachedEnv) {
    return cachedEnv;
  }

  cachedEnv = envSchema.parse({
    DATABASE_URL: process.env.DATABASE_URL,
    AUTH_SECRET: process.env.AUTH_SECRET,
    AUTH_URL: process.env.AUTH_URL,
    AUTH_TRUST_HOST: process.env.AUTH_TRUST_HOST,
    AUTH_SESSION_MAX_AGE: process.env.AUTH_SESSION_MAX_AGE,
    EMAIL_FROM: process.env.EMAIL_FROM,
    EMAIL_PROVIDER_MODE: process.env.EMAIL_PROVIDER_MODE,
    EMAIL_PROVIDER_API_KEY: process.env.EMAIL_PROVIDER_API_KEY,
    PAYMENT_PROVIDER_NAME: process.env.PAYMENT_PROVIDER_NAME,
    PAYMENT_PROVIDER_API_KEY: process.env.PAYMENT_PROVIDER_API_KEY,
    PAYMENT_PROVIDER_PUBLIC_KEY: process.env.PAYMENT_PROVIDER_PUBLIC_KEY,
    PAYMENT_PROVIDER_WEBHOOK_SECRET: process.env.PAYMENT_PROVIDER_WEBHOOK_SECRET,
    REFERRAL_PROGRAM_ENABLED: process.env.REFERRAL_PROGRAM_ENABLED,
    REFERRAL_QUERY_PARAM: process.env.REFERRAL_QUERY_PARAM,
    REFERRAL_SHARE_PATH: process.env.REFERRAL_SHARE_PATH,
    REFERRAL_CODE_LENGTH: process.env.REFERRAL_CODE_LENGTH,
    OBJECT_STORAGE_BUCKET: process.env.OBJECT_STORAGE_BUCKET,
    OBJECT_STORAGE_REGION: process.env.OBJECT_STORAGE_REGION,
    OBJECT_STORAGE_ACCESS_KEY: process.env.OBJECT_STORAGE_ACCESS_KEY,
    OBJECT_STORAGE_SECRET_KEY: process.env.OBJECT_STORAGE_SECRET_KEY,
    OBJECT_STORAGE_BASE_URL: process.env.OBJECT_STORAGE_BASE_URL,
    APP_BASE_URL: process.env.APP_BASE_URL
  });

  return cachedEnv;
}

export type ServerEnv = ReturnType<typeof getEnv>;
