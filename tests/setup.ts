import { config } from 'dotenv';
import path from 'path';

config({ path: path.join(__dirname, '..', '.env.test') });

process.env.NODE_ENV = 'test';
process.env.PORT = '3001';
process.env.OPENROUTER_API_KEY = 'test-api-key';
process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL = 'test@test.iam.gserviceaccount.com';
process.env.GOOGLE_PRIVATE_KEY = 'test-private-key';
process.env.GOOGLE_PROJECT_ID = 'test-project';
process.env.GOOGLE_SHEET_ID = 'test-sheet-id';

jest.setTimeout(30000);