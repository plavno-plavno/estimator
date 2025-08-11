import { config } from 'dotenv';
import { z } from 'zod';

config();

const ConfigSchema = z.object({
  openRouterApiKey: z.string().min(1, 'OpenRouter API key is required'),
  openRouterBaseUrl: z.string().url().default('https://openrouter.ai/api/v1'),
  googleServiceAccountEmail: z.string().email('Invalid Google service account email'),
  googlePrivateKey: z.string().min(1, 'Google private key is required'),
  googleProjectId: z.string().min(1, 'Google project ID is required'),
  googleSheetId: z.string().optional(),
  port: z.coerce.number().default(3000),
  nodeEnv: z.enum(['development', 'production', 'test']).default('development'),
  defaultModel: z.string().default('anthropic/claude-3-sonnet'),
  maxTokens: z.coerce.number().default(4000),
  temperature: z.coerce.number().min(0).max(1).default(0.3),
});

function validateConfig(): z.infer<typeof ConfigSchema> {
  const rawConfig = {
    openRouterApiKey: process.env.OPENROUTER_API_KEY,
    openRouterBaseUrl: process.env.OPENROUTER_BASE_URL,
    googleServiceAccountEmail: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    googlePrivateKey: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    googleProjectId: process.env.GOOGLE_PROJECT_ID,
    googleSheetId: process.env.GOOGLE_SHEET_ID,
    port: process.env.PORT,
    nodeEnv: process.env.NODE_ENV,
    defaultModel: process.env.DEFAULT_MODEL,
    maxTokens: process.env.MAX_TOKENS,
    temperature: process.env.TEMPERATURE,
  };

  try {
    return ConfigSchema.parse(rawConfig);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errorMessages = error.errors.map(err => `${err.path.join('.')}: ${err.message}`);
      throw new Error(`Configuration validation failed:\n${errorMessages.join('\n')}`);
    }
    throw error;
  }
}

export const appConfig = validateConfig();

export class ConfigManager {
  static get openRouter(): { apiKey: string; baseUrl: string; defaultModel: string; maxTokens: number; temperature: number } {
    return {
      apiKey: appConfig.openRouterApiKey,
      baseUrl: appConfig.openRouterBaseUrl,
      defaultModel: appConfig.defaultModel,
      maxTokens: appConfig.maxTokens,
      temperature: appConfig.temperature,
    };
  }

  static get googleSheets(): { serviceAccountEmail: string; privateKey: string; projectId: string; sheetId?: string } {
    return {
      serviceAccountEmail: appConfig.googleServiceAccountEmail,
      privateKey: appConfig.googlePrivateKey,
      projectId: appConfig.googleProjectId,
      sheetId: appConfig.googleSheetId,
    };
  }

  static get server(): { port: number; nodeEnv: string } {
    return {
      port: appConfig.port,
      nodeEnv: appConfig.nodeEnv,
    };
  }

  static get isDevelopment(): boolean {
    return appConfig.nodeEnv === 'development';
  }

  static get isProduction(): boolean {
    return appConfig.nodeEnv === 'production';
  }

  static get isTest(): boolean {
    return appConfig.nodeEnv === 'test';
  }
}