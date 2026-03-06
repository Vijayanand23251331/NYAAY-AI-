import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    """Application configuration."""
    SECRET_KEY = os.getenv('SECRET_KEY', 'talent-lens-secret-key-change-in-production')
    JWT_SECRET = os.getenv('JWT_SECRET', 'jwt-super-secret-key-2024')
    JWT_EXPIRY_HOURS = 24

    # MongoDB
    MONGO_URI = os.getenv('MONGO_URI', 'mongodb://localhost:27017/')
    MONGO_DB_NAME = os.getenv('MONGO_DB_NAME', 'talent_lens')

    # File uploads
    UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'uploads')
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16MB max
    ALLOWED_EXTENSIONS = {'pdf'}

    # CORS
    CORS_ORIGINS = os.getenv('CORS_ORIGINS', '*')

    # OTP settings
    OTP_EXPIRY_MINUTES = 5
