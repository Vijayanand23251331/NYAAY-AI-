import express from 'express';
import { ObjectId } from 'mongodb';
import archiver from 'archiver';
import path from 'path';
import fs from 'fs';
import { tokenRequired, roleRequired } from '../middleware/authMiddleware.js';
import { createJob, createApplication } from '../models/job.js';
import { calculateMatchScore, rankCandidates, shortlistCandidates } from '../services/aiEngine.js';
import { config } from '../config/config.js';

const router = express.Router();

router.post('/api/jobs', tokenRequired, roleRequired('company'), async (req, res) => {
  const db = req.app.locals.db;
  const data = req.body;
  
  if (!data.title) {
    return res.status(400).json({ error: 'Job title is required' });
  }
  if (!data.required_skills || data.required_skills.length === 0) {
    return res.status(400).json({ error: 'At least one required skill is needed' });
  }
  
  const job = createJob(data, req.userId);
  await db.collection('jobs').insertOne(job);
  
  res.status(201).json({
    message: 'Job posted successfully',
    job: {
      id: job._id.toString(),
      title: job.title,
      company_id: req.userId,
      status: 'active'
    }
  });
});

router.get('/api/jobs', async (req, res) => {
  const db = req.app.locals.db;
  
  const query = { status: 'active' };
  
  if (req.query.skills) {
    const skillList = req.query.skills.split(',').map(s => s.trim().toLowerCase());
    query.required_skills = { $in: skillList };
  }
  
  if (req.query.location) {
    query.location = { $regex: req.query.location, $options: 'i' };
  }
  
  if (req.query.min_experience) {
    query.min_experience = { $lte: parseInt(req.query.min_experience) };
  }
  
  if (req.query.min_salary) {
    query.salary_max = { $gte: parseInt(req.query.min_salary) };
  }
  
  if (req.query.search) {
    query.title = { $regex: req.query.search, $options: 'i' };
  }
  
  const jobs = await db.collection('jobs')
    .find(query)
    .sort({ created_at: -1 })
    .limit(50)
    .toArray();
  
  const result = [];
  for (const job of jobs) {
    const company = await db.collection('users').findOne({ _id: new ObjectId(job.company_id) });
    result.push({
      id: job._id.toString(),
      title: job.title || '',
      description: job.description || '',
      required_skills: job.required_skills || [],
      min_experience: job.min_experience || 0,
      max_experience: job.max_experience || 99,
      location: job.location || '',
      salary_min: job.salary_min || 0,
      salary_max: job.salary_max || 0,
      job_type: job.job_type || 'Full-time',
      candidates_needed: job.candidates_needed || 10,
      applicants_count: job.applicants_count || 0,
      company_name: company ? (company.company_name || 'Unknown') : 'Unknown',
      company_id: job.company_id || '',
      created_at: job.created_at ? job.created_at.toISOString() : ''
    });
  }
  
  res.json(result);
});

router.get('/api/jobs/:jobId', async (req, res) => {
  const db = req.app.locals.db;
  
  let job;
  try {
    job = await db.collection('jobs').findOne({ _id: new ObjectId(req.params.jobId) });
  } catch (error) {
    return res.status(400).json({ error: 'Invalid job ID' });
  }
  
  if (!job) {
    return res.status(404).json({ error: 'Job not found' });
  }
  
  const company = await db.collection('users').findOne({ _id: new ObjectId(job.company_id) });
  
  res.json({
    id: job._id.toString(),
    title: job.title || '',
    description: job.description || '',
    required_skills: job.required_skills || [],
    min_experience: job.min_experience || 0,
    max_experience: job.max_experience || 99,
    location: job.location || '',
    salary_min: job.salary_min || 0,
    salary_max: job.salary_max || 0,
    job_type: job.job_type || 'Full-time',
    candidates_needed: job.candidates_needed || 10,
    applicants_count: job.applicants_count || 0,
    company_name: company ? (company.company_name || 'Unknown') : 'Unknown',
    company_industry: company ? (company.industry || '') : '',
    company_location: company ? (company.location || '') : '',
    created_at: job.created_at ? job.created_at.toISOString() : ''
  });
});

router.post('/api/jobs/:jobId/apply', tokenRequired, roleRequired('candidate'), async (req, res) => {
  const db = req.app.locals.db;
  
  let job;
  try {
    job = await db.collection('jobs').findOne({ _id: new ObjectId(req.params.jobId) });
  } catch (error) {
    return res.status(400).json({ error: 'Invalid job ID' });
  }
  
  if (!job) {
    return res.status(404).json({ error: 'Job not found' });
  }
  
  if (job.status !== 'active') {
    return res.status(400).json({ error: 'This job is no longer accepting applications' });
  }
  
  const existing = await db.collection('applications').findOne({
    candidate_id: req.userId,
    job_id: req.params.jobId
  });
  
  if (existing) {
    return res.status(409).json({ error: 'You have already applied to this job' });
  }
  
  const candidate = await db.collection('users').findOne({ _id: new ObjectId(req.userId) });
  if (!candidate) {
    return res.status(404).json({ error: 'Candidate not found' });
  }
  
  const { score, breakdown } = calculateMatchScore(candidate.resume_data, job);
  
  const application = createApplication(req.userId, req.params.jobId);
  application.ai_score = score;
  application.ai_breakdown = breakdown;
  
  await db.collection('applications').insertOne(application);
  
  await db.collection('jobs').updateOne(
    { _id: new ObjectId(req.params.jobId) },
    { $inc: { applicants_count: 1 } }
  );
  
  res.status(201).json({
    message: 'Application submitted successfully',
    ai_score: score,
    application_id: application._id.toString()
  });
});

router.get('/api/jobs/:jobId/applicants', tokenRequired, roleRequired('company'), async (req, res) => {
  const db = req.app.locals.db;
  
  let job;
  try {
    job = await db.collection('jobs').findOne({ _id: new ObjectId(req.params.jobId) });
  } catch (error) {
    return res.status(400).json({ error: 'Invalid job ID' });
  }
  
  if (!job) {
    return res.status(404).json({ error: 'Job not found' });
  }
  
  if (job.company_id !== req.userId) {
    return res.status(403).json({ error: 'Access denied' });
  }
  
  const applications = await db.collection('applications')
    .find({ job_id: req.params.jobId })
    .sort({ ai_score: -1 })
    .toArray();
  
  const result = [];
  for (const app of applications) {
    const candidate = await db.collection('users').findOne({ _id: new ObjectId(app.candidate_id) });
    if (candidate) {
      result.push({
        application_id: app._id.toString(),
        candidate_id: candidate._id.toString(),
        name: candidate.name || 'Unknown',
        email: candidate.email || '',
        skills: candidate.skills || [],
        experience_years: candidate.experience_years || 0,
        ai_score: app.ai_score || 0,
        ai_breakdown: app.ai_breakdown || {},
        status: app.status || 'pending',
        has_resume: !!candidate.resume_file,
        applied_at: app.applied_at ? app.applied_at.toISOString() : ''
      });
    }
  }
  
  res.json(result);
});

router.post('/api/jobs/:jobId/shortlist', tokenRequired, roleRequired('company'), async (req, res) => {
  const db = req.app.locals.db;
  
  let job;
  try {
    job = await db.collection('jobs').findOne({ _id: new ObjectId(req.params.jobId) });
  } catch (error) {
    return res.status(400).json({ error: 'Invalid job ID' });
  }
  
  if (!job) {
    return res.status(404).json({ error: 'Job not found' });
  }
  
  if (job.company_id !== req.userId) {
    return res.status(403).json({ error: 'Access denied' });
  }
  
  const count = req.body.count || job.candidates_needed || 10;
  
  const applications = await db.collection('applications')
    .find({ job_id: req.params.jobId, status: 'pending' })
    .toArray();
  
  if (applications.length === 0) {
    return res.status(400).json({ error: 'No pending applications to shortlist' });
  }
  
  const candidates = [];
  for (const app of applications) {
    const candidate = await db.collection('users').findOne({ _id: new ObjectId(app.candidate_id) });
    if (candidate) {
      candidates.push(candidate);
    }
  }
  
  const ranked = rankCandidates(candidates, job);
  const { shortlisted, rejected } = shortlistCandidates(ranked, count);
  
  for (const s of shortlisted) {
    await db.collection('applications').updateOne(
      { candidate_id: s.candidate_id, job_id: req.params.jobId },
      {
        $set: {
          status: 'shortlisted',
          ai_score: s.score,
          ai_breakdown: s.breakdown,
          updated_at: new Date()
        }
      }
    );
  }
  
  for (const r of rejected) {
    await db.collection('applications').updateOne(
      { candidate_id: r.candidate_id, job_id: req.params.jobId },
      {
        $set: {
          status: 'rejected',
          ai_score: r.score,
          ai_breakdown: r.breakdown,
          updated_at: new Date()
        }
      }
    );
  }
  
  await db.collection('jobs').updateOne(
    { _id: new ObjectId(req.params.jobId) },
    { $set: { shortlisted_count: shortlisted.length } }
  );
  
  res.json({
    message: `Shortlisted ${shortlisted.length} candidates out of ${ranked.length}`,
    shortlisted,
    rejected
  });
});

router.get('/api/jobs/:jobId/download-resumes', tokenRequired, roleRequired('company'), async (req, res) => {
  const db = req.app.locals.db;
  
  let job;
  try {
    job = await db.collection('jobs').findOne({ _id: new ObjectId(req.params.jobId) });
  } catch (error) {
    return res.status(400).json({ error: 'Invalid job ID' });
  }
  
  if (!job || job.company_id !== req.userId) {
    return res.status(403).json({ error: 'Access denied' });
  }
  
  const applications = await db.collection('applications')
    .find({ job_id: req.params.jobId, status: 'shortlisted' })
    .toArray();
  
  if (applications.length === 0) {
    return res.status(404).json({ error: 'No shortlisted candidates' });
  }
  
  res.setHeader('Content-Type', 'application/zip');
  res.setHeader('Content-Disposition', `attachment; filename=shortlisted_resumes_${req.params.jobId}.zip`);
  
  const archive = archiver('zip', { zlib: { level: 9 } });
  archive.pipe(res);
  
  for (const app of applications) {
    const candidate = await db.collection('users').findOne({ _id: new ObjectId(app.candidate_id) });
    if (candidate && candidate.resume_file) {
      const filepath = path.join(config.UPLOAD_FOLDER, candidate.resume_file);
      if (fs.existsSync(filepath)) {
        const name = `${candidate.name || 'unknown'}_${candidate.resume_file}`;
        archive.file(filepath, { name });
      }
    }
  }
  
  archive.finalize();
});

router.put('/api/jobs/:jobId', tokenRequired, roleRequired('company'), async (req, res) => {
  const db = req.app.locals.db;
  
  let job;
  try {
    job = await db.collection('jobs').findOne({ _id: new ObjectId(req.params.jobId) });
  } catch (error) {
    return res.status(400).json({ error: 'Invalid job ID' });
  }
  
  if (!job || job.company_id !== req.userId) {
    return res.status(403).json({ error: 'Access denied' });
  }
  
  const data = req.body;
  const updateFields = {};
  const allowed = ['title', 'description', 'required_skills', 'min_experience', 'max_experience', 
                   'location', 'salary_min', 'salary_max', 'job_type', 'candidates_needed', 'status'];
  
  for (const field of allowed) {
    if (field in data) {
      updateFields[field] = data[field];
    }
  }
  
  updateFields.updated_at = new Date();
  
  await db.collection('jobs').updateOne(
    { _id: new ObjectId(req.params.jobId) },
    { $set: updateFields }
  );
  
  res.json({ message: 'Job updated' });
});

export default router;
