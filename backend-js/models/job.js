import { ObjectId } from 'mongodb';

export const createJob = (data, companyId) => {
  return {
    _id: new ObjectId(),
    company_id: companyId,
    title: data.title || '',
    description: data.description || '',
    required_skills: data.required_skills || [],
    min_experience: data.min_experience || 0,
    max_experience: data.max_experience || 99,
    location: data.location || '',
    salary_min: data.salary_min || 0,
    salary_max: data.salary_max || 0,
    job_type: data.job_type || 'Full-time',
    candidates_needed: data.candidates_needed || 10,
    status: 'active',
    applicants_count: 0,
    shortlisted_count: 0,
    created_at: new Date(),
    updated_at: new Date()
  };
};

export const createApplication = (candidateId, jobId) => {
  return {
    _id: new ObjectId(),
    candidate_id: candidateId,
    job_id: jobId,
    ai_score: 0.0,
    ai_breakdown: {},
    status: 'pending',
    applied_at: new Date(),
    updated_at: new Date()
  };
};
