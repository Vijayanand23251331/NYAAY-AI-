import express from 'express';
import { ObjectId } from 'mongodb';
import { createCandidate, createCompany } from '../models/user.js';
import { hashPassword, verifyPassword, generateToken, generateOTP, verifyOTP } from '../services/authService.js';

const router = express.Router();

router.post('/api/auth/send-otp', (req, res) => {
  const { phone } = req.body;
  if (!phone) {
    return res.status(400).json({ error: 'Phone number is required' });
  }
  
  const otp = generateOTP(phone);
  res.json({
    message: 'OTP sent successfully',
    debug_otp: otp // Remove in production
  });
});

router.post('/api/auth/verify-otp', (req, res) => {
  const { phone, otp } = req.body;
  
  if (!phone || !otp) {
    return res.status(400).json({ error: 'Phone and OTP are required' });
  }
  
  const result = verifyOTP(phone, otp);
  if (result.success) {
    return res.json({ message: result.message, verified: true });
  }
  res.status(400).json({ error: result.message, verified: false });
});

router.post('/api/auth/register/candidate', async (req, res) => {
  const db = req.app.locals.db;
  const data = req.body;
  
  const email = (data.email || '').trim().toLowerCase();
  const username = (data.username || '').trim();
  const password = data.password || '';
  const name = (data.name || '').trim();
  const phone = (data.phone || '').trim();
  
  if (!email || !password || !name) {
    return res.status(400).json({ error: 'Name, email, and password are required' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }
  
  const existing = await db.collection('users').findOne({ email });
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists' });
  }
  
  const candidateData = {
    name,
    username: username || email.split('@')[0],
    email,
    phone,
    password_hash: await hashPassword(password)
  };
  
  const candidate = createCandidate(candidateData);
  await db.collection('users').insertOne(candidate);
  
  const token = generateToken(candidate._id, 'candidate');
  
  res.status(201).json({
    message: 'Registration successful',
    token,
    user: {
      id: candidate._id.toString(),
      name: candidate.name,
      email: candidate.email,
      role: 'candidate',
      username: candidate.username
    }
  });
});

router.post('/api/auth/register/company', async (req, res) => {
  const db = req.app.locals.db;
  const data = req.body;
  
  const email = (data.email || '').trim().toLowerCase();
  const companyName = (data.company_name || '').trim();
  const password = data.password || '';
  const phone = (data.phone || '').trim();
  const industry = (data.industry || '').trim();
  const description = (data.description || '').trim();
  
  if (!email || !password || !companyName) {
    return res.status(400).json({ error: 'Company name, email, and password are required' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }
  
  const existing = await db.collection('users').findOne({ email });
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists' });
  }
  
  const companyData = {
    company_name: companyName,
    email,
    phone,
    password_hash: await hashPassword(password),
    industry,
    description
  };
  
  const company = createCompany(companyData);
  await db.collection('users').insertOne(company);
  
  const token = generateToken(company._id, 'company');
  
  res.status(201).json({
    message: 'Registration successful',
    token,
    user: {
      id: company._id.toString(),
      company_name: company.company_name,
      company_id: company.company_id,
      email: company.email,
      role: 'company'
    }
  });
});

router.post('/api/auth/login', async (req, res) => {
  const db = req.app.locals.db;
  const data = req.body;
  
  const email = (data.email || '').trim().toLowerCase();
  const password = data.password || '';
  
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  
  const user = await db.collection('users').findOne({ email });
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  
  const isValid = await verifyPassword(password, user.password_hash);
  if (!isValid) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  
  const role = user.role || 'candidate';
  const token = generateToken(user._id, role);
  
  const userData = {
    id: user._id.toString(),
    email: user.email,
    role
  };
  
  if (role === 'candidate') {
    userData.name = user.name || '';
    userData.username = user.username || '';
  } else {
    userData.company_name = user.company_name || '';
    userData.company_id = user.company_id || '';
  }
  
  res.json({
    message: 'Login successful',
    token,
    user: userData
  });
});

export default router;
