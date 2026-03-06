import express from 'express';
import { ObjectId } from 'mongodb';
import { tokenRequired, roleRequired } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/api/company/profile', tokenRequired, roleRequired('company'), async (req, res) => {
  const db = req.app.locals.db;
  const user = await db.collection('users').findOne({ _id: new ObjectId(req.userId) });
  
  if (!user) {
    return res.status(404).json({ error: 'Company not found' });
  }
  
  res.json({
    id: user._id.toString(),
    company_name: user.company_name || '',
    company_id: user.company_id || '',
    email: user.email || '',
    phone: user.phone || '',
    industry: user.industry || '',
    description: user.description || '',
    website: user.website || '',
    location: user.location || ''
  });
});

router.put('/api/company/profile', tokenRequired, roleRequired('company'), async (req, res) => {
  const db = req.app.locals.db;
  const data = req.body;
  
  const updateFields = {};
  const allowed = ['company_name', 'phone', 'industry', 'description', 'website', 'location'];
  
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
  
  res.json({ message: 'Profile updated' });
});

router.get('/api/company/dashboard', tokenRequired, roleRequired('company'), async (req, res) => {
  const db = req.app.locals.db;
  
  const jobs = await db.collection('jobs').find({ company_id: req.userId }).toArray();
  const jobIds = jobs.map(j => j._id.toString());
  
  const applications = await db.collection('applications').find({ job_id: { $in: jobIds } }).toArray();
  
  const totalJobs = jobs.length;
  const activeJobs = jobs.filter(j => j.status === 'active').length;
  const totalApplicants = applications.length;
  const shortlisted = applications.filter(a => a.status === 'shortlisted').length;
  const rejected = applications.filter(a => a.status === 'rejected').length;
  const pending = applications.filter(a => a.status === 'pending').length;
  
  const jobStats = jobs.map(job => {
    const jid = job._id.toString();
    const jobApps = applications.filter(a => a.job_id === jid);
    return {
      job_id: jid,
      title: job.title || '',
      status: job.status || '',
      applicants: jobApps.length,
      shortlisted: jobApps.filter(a => a.status === 'shortlisted').length,
      candidates_needed: job.candidates_needed || 0
    };
  });
  
  res.json({
    total_jobs: totalJobs,
    active_jobs: activeJobs,
    total_applicants: totalApplicants,
    shortlisted,
    rejected,
    pending,
    job_stats: jobStats
  });
});

export default router;
