import express from 'express';
import { ObjectId } from 'mongodb';
import multer from 'multer';
import path from 'path';
import fs from 'fs/promises';
import { tokenRequired, roleRequired } from '../middleware/authMiddleware.js';
import { extractTextFromPDF, getFullText } from '../services/resumeParser.js';
import { analyzeResume } from '../services/aiEngine.js';
import { calculateProfileStrength } from '../models/user.js';
import { config } from '../config/config.js';

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    await fs.mkdir(config.UPLOAD_FOLDER, { recursive: true });
    cb(null, config.UPLOAD_FOLDER);
  },
  filename: (req, file, cb) => {
    cb(null, `${req.userId}_${file.originalname}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: config.MAX_CONTENT_LENGTH },
  fileFilter: (req, file, cb) => {
    if (file.originalname.toLowerCase().endsWith('.pdf')) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  }
});

router.get('/api/candidate/profile', tokenRequired, roleRequired('candidate'), async (req, res) => {
  const db = req.app.locals.db;
  const user = await db.collection('users').findOne({ _id: new ObjectId(req.userId) });
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  const profile = {
    id: user._id.toString(),
    name: user.name || '',
    username: user.username || '',
    email: user.email || '',
    phone: user.phone || '',
    skills: user.skills || [],
    education: user.education || [],
    experience_years: user.experience_years || 0,
    location: user.location || '',
    bio: user.bio || '',
    profile_strength: calculateProfileStrength(user),
    resume_data: user.resume_data,
    has_resume: !!user.resume_file
  };
  
  res.json(profile);
});

router.put('/api/candidate/profile', tokenRequired, roleRequired('candidate'), async (req, res) => {
  const db = req.app.locals.db;
  const data = req.body;
  
  const updateFields = {};
  const allowed = ['name', 'username', 'phone', 'skills', 'education', 'experience_years', 'location', 'bio'];
  
  for (const field of allowed) {
    if (field in data) {
      updateFields[field] = data[field];
    }
  }
  
  updateFields.updated_at = new Date();
  
  await db.collection('users').updateOne(
    { _id: new ObjectId(req.userId) },
    { $set: updateFields }
  );
  
  const user = await db.collection('users').findOne({ _id: new ObjectId(req.userId) });
  const strength = calculateProfileStrength(user);
  
  await db.collection('users').updateOne(
    { _id: new ObjectId(req.userId) },
    { $set: { profile_strength: strength } }
  );
  
  res.json({ message: 'Profile updated', profile_strength: strength });
});

router.post('/api/candidate/resume', tokenRequired, roleRequired('candidate'), upload.single('resume'), async (req, res) => {
  const db = req.app.locals.db;
  
  if (!req.file) {
    return res.status(400).json({ error: 'No resume file uploaded' });
  }
  
  const textLines = await extractTextFromPDF(req.file.path);
  const fullText = getFullText(textLines);
  
  if (!fullText.trim()) {
    return res.status(400).json({ error: 'Could not extract text from PDF. Please ensure it is not scanned/image-based.' });
  }
  
  const resumeData = analyzeResume(fullText);
  
  await db.collection('users').updateOne(
    { _id: new ObjectId(req.userId) },
    {
      $set: {
        resume_file: req.file.filename,
        resume_data: resumeData,
        skills: resumeData.skills || [],
        experience_years: resumeData.experience_years || 0,
        education: resumeData.education || [],
        updated_at: new Date()
      }
    }
  );
  
  const user = await db.collection('users').findOne({ _id: new ObjectId(req.userId) });
  const strength = calculateProfileStrength(user);
  
  await db.collection('users').updateOne(
    { _id: new ObjectId(req.userId) },
    { $set: { profile_strength: strength } }
  );
  
  res.json({
    message: 'Resume uploaded and analyzed successfully',
    resume_data: resumeData,
    profile_strength: strength
  });
});

router.get('/api/candidate/applications', tokenRequired, roleRequired('candidate'), async (req, res) => {
  const db = req.app.locals.db;
  
  const applications = await db.collection('applications')
    .find({ candidate_id: req.userId })
    .sort({ applied_at: -1 })
    .toArray();
  
  const result = [];
  for (const app of applications) {
    const job = await db.collection('jobs').findOne({ _id: new ObjectId(app.job_id) });
    let company = null;
    if (job) {
      company = await db.collection('users').findOne({ _id: new ObjectId(job.company_id) });
    }
    
    result.push({
      id: app._id.toString(),
      job_id: app.job_id,
      job_title: job ? (job.title || 'Unknown') : 'Unknown',
      company_name: company ? (company.company_name || 'Unknown') : 'Unknown',
      ai_score: app.ai_score || 0,
      status: app.status || 'pending',
      applied_at: app.applied_at ? app.applied_at.toISOString() : ''
    });
  }
  
  res.json(result);
});

router.get('/api/candidate/dashboard', tokenRequired, roleRequired('candidate'), async (req, res) => {
  const db = req.app.locals.db;
  
  const user = await db.collection('users').findOne({ _id: new ObjectId(req.userId) });
  const applications = await db.collection('applications').find({ candidate_id: req.userId }).toArray();
  
  const totalApps = applications.length;
  const shortlisted = applications.filter(a => a.status === 'shortlisted').length;
  const rejected = applications.filter(a => a.status === 'rejected').length;
  const pending = applications.filter(a => a.status === 'pending').length;
  
  const scores = applications.filter(a => a.ai_score > 0).map(a => a.ai_score);
  const avgScore = scores.length > 0 ? parseFloat((scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1)) : 0;
  
  res.json({
    profile_strength: user ? calculateProfileStrength(user) : 0,
    total_applications: totalApps,
    shortlisted,
    rejected,
    pending,
    average_score: avgScore,
    resume_uploaded: user ? !!user.resume_file : false,
    skills_count: user ? (user.skills || []).length : 0
  });
});

export default router;
