import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { config } from '../config/config.js';

// In-memory OTP store (use Redis in production)
const otpStore = new Map();

export const hashPassword = async (password) => {
  return await bcrypt.hash(password, 10);
};

export const verifyPassword = async (password, passwordHash) => {
  return await bcrypt.compare(password, passwordHash);
};

export const generateToken = (userId, role) => {
  const payload = {
    user_id: userId.toString(),
    role: role,
    exp: Math.floor(Date.now() / 1000) + (config.JWT_EXPIRY_HOURS * 3600),
    iat: Math.floor(Date.now() / 1000)
  };
  return jwt.sign(payload, config.JWT_SECRET);
};

export const decodeToken = (token) => {
  try {
    return jwt.verify(token, config.JWT_SECRET);
  } catch (error) {
    return null;
  }
};

export const generateOTP = (phone) => {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  otpStore.set(phone, {
    otp: otp,
    createdAt: Date.now(),
    attempts: 0
  });
  
  // In production, send via Twilio/SMS provider
  console.log(`[OTP] Code for ${phone}: ${otp}`);
  return otp;
};

export const verifyOTP = (phone, otp) => {
  const stored = otpStore.get(phone);
  if (!stored) {
    return { success: false, message: 'No OTP requested for this number' };
  }
  
  // Check expiry
  const elapsed = (Date.now() - stored.createdAt) / 1000;
  if (elapsed > config.OTP_EXPIRY_MINUTES * 60) {
    otpStore.delete(phone);
    return { success: false, message: 'OTP expired' };
  }
  
  // Check attempts
  stored.attempts += 1;
  if (stored.attempts > 5) {
    otpStore.delete(phone);
    return { success: false, message: 'Too many attempts' };
  }
  
  if (stored.otp === otp) {
    otpStore.delete(phone);
    return { success: true, message: 'OTP verified' };
  }
  
  return { success: false, message: 'Invalid OTP' };
};
