import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const config = {
  SECRET_KEY: process.env.SECRET_KEY || 'talent-lens-secret-key-change-in-production',
  JWT_SECRET: process.env.JWT_SECRET || 'jwt-super-secret-key-2024',
  JWT_EXPIRY_HOURS: parseInt(process.env.JWT_EXPIRY_HOURS) || 24,
  
  MONGO_URI: process.env.MONGO_URI || 'mongodb://localhost:27017/',
  MONGO_DB_NAME: process.env.MONGO_DB_NAME || 'talent_lens',
  
  UPLOAD_FOLDER: path.join(__dirname, '..', 'uploads'),
  MAX_CONTENT_LENGTH: 16 * 1024 * 1024, // 16MB
  ALLOWED_EXTENSIONS: ['pdf'],
  
  CORS_ORIGINS: process.env.CORS_ORIGINS || '*',
  
  OTP_EXPIRY_MINUTES: parseInt(process.env.OTP_EXPIRY_MINUTES) || 5,
  
  PORT: parseInt(process.env.PORT) || 5000
};
