// Loads .env once and exposes a single, typed config object.
// Every other file imports config from here instead of reading process.env directly.
import dotenv from 'dotenv';

dotenv.config({ quiet: true });

const required = ['MONGO_URI', 'JWT_SECRET'];
const missing = required.filter((key) => !process.env[key]);

if (missing.length) {
  console.error(`❌ Missing required environment variables: ${missing.join(', ')}`);
  console.error('   Copy server/.env.example to server/.env and fill in the values.');
  process.exit(1);
}

if (process.env.MONGO_URI.includes('<db_password>')) {
  console.error('❌ MONGO_URI still contains the <db_password> placeholder.');
  console.error('   Open server/.env and replace <db_password> with your Atlas database user password.');
  process.exit(1);
}

const isProduction = process.env.NODE_ENV === 'production';

// Production safety checks
if (isProduction && process.env.JWT_SECRET.length < 32) {
  console.error('❌ JWT_SECRET is too short for production. Use at least 32 random characters.');
  console.error('   Generate one with:  node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'hex\'))"');
  process.exit(1);
}
const uploadProvider = process.env.UPLOAD_PROVIDER || 'local';
if (!['local', 'cloudinary'].includes(uploadProvider)) {
  console.error('❌ UPLOAD_PROVIDER must be "local" or "cloudinary".');
  process.exit(1);
}
if (uploadProvider === 'cloudinary' && !(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET)) {
  console.error('❌ UPLOAD_PROVIDER=cloudinary needs CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.');
  process.exit(1);
}
if (isProduction && uploadProvider === 'local') {
  console.warn('⚠️  UPLOAD_PROVIDER=local in production: uploaded images are lost whenever a free host restarts. Use cloudinary.');
}

const config = {
  env: process.env.NODE_ENV || 'development',
  isDev: (process.env.NODE_ENV || 'development') === 'development',
  port: Number(process.env.PORT) || 5000,
  // One or more allowed frontend addresses, comma separated (only needed when the
  // frontend is hosted separately, e.g. on Vercel without the /api rewrite)
  clientUrl: (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map((u) => u.trim()).filter(Boolean),
  isProduction,

  mongoUri: process.env.MONGO_URI,

  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  bcryptSaltRounds: Number(process.env.BCRYPT_SALT_ROUNDS) || 10,

  // Used by the AI Design Assistant (Stage 4). Optional until then —
  // without a key, Moldify falls back to the predefined design themes.
  gemini: {
    apiKey: process.env.GEMINI_API_KEY || '',
    // Free-tier models. If the first fails (quota/unavailable), the next is tried.
    model: process.env.GEMINI_MODEL || 'gemini-3.5-flash',
    fallbackModels: (process.env.GEMINI_FALLBACK_MODELS || 'gemini-3.1-flash-lite,gemini-2.5-flash')
      .split(',')
      .map((m) => m.trim())
      .filter(Boolean),
    timeoutMs: Number(process.env.GEMINI_TIMEOUT_MS) || 45000,
  },
  // Moldify's own cap per store per day, so one shop can't use up the shared free quota
  ai: {
    dailyLimitPerStore: Number(process.env.AI_DAILY_LIMIT) || 15,
  },

  upload: {
    provider: uploadProvider,
    cloudinary: {
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
      apiKey: process.env.CLOUDINARY_API_KEY,
      apiSecret: process.env.CLOUDINARY_API_SECRET,
    },
  },
};

export default config;
