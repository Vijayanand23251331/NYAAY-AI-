"""Authentication service — JWT tokens, password hashing, OTP."""
import jwt
import bcrypt
import random
import time
from datetime import datetime, timedelta
from config import Config


# In-memory OTP store (use Redis in production)
_otp_store = {}


def hash_password(password):
    """Hash a password using bcrypt."""
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')


def verify_password(password, password_hash):
    """Verify a password against its hash."""
    return bcrypt.checkpw(password.encode('utf-8'), password_hash.encode('utf-8'))


def generate_token(user_id, role):
    """Generate a JWT token."""
    payload = {
        'user_id': str(user_id),
        'role': role,
        'exp': datetime.utcnow() + timedelta(hours=Config.JWT_EXPIRY_HOURS),
        'iat': datetime.utcnow()
    }
    return jwt.encode(payload, Config.JWT_SECRET, algorithm='HS256')


def decode_token(token):
    """Decode and verify a JWT token."""
    try:
        payload = jwt.decode(token, Config.JWT_SECRET, algorithms=['HS256'])
        return payload
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None


def generate_otp(phone):
    """Generate a 6-digit OTP for phone verification."""
    otp = str(random.randint(100000, 999999))
    _otp_store[phone] = {
        'otp': otp,
        'created_at': time.time(),
        'attempts': 0
    }
    # In production, send via Twilio/SMS provider
    print(f"[OTP] Code for {phone}: {otp}")
    return otp


def verify_otp(phone, otp):
    """Verify an OTP code."""
    stored = _otp_store.get(phone)
    if not stored:
        return False, "No OTP requested for this number"
    
    # Check expiry
    elapsed = time.time() - stored['created_at']
    if elapsed > Config.OTP_EXPIRY_MINUTES * 60:
        del _otp_store[phone]
        return False, "OTP expired"
    
    # Check attempts
    stored['attempts'] += 1
    if stored['attempts'] > 5:
        del _otp_store[phone]
        return False, "Too many attempts"
    
    if stored['otp'] == otp:
        del _otp_store[phone]
        return True, "OTP verified"
    
    return False, "Invalid OTP"
