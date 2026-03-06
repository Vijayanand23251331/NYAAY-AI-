import { ObjectId } from 'mongodb';
import crypto from 'crypto';

export const createCandidate = (data) => {
  return {
    _id: new ObjectId(),
    role: 'candidate',
    name: data.name || '',
    username: data.username || '',
    email: data.email || '',
    phone: data.phone || '',
    password_hash: data.password_hash || '',
    skills: data.skills || [],
    education: data.education || [],
    experience_years: data.experience_years || 0,
    location: data.location || '',
    bio: data.bio || '',
    resume_file: null,
    resume_data: null,
    profile_strength: 0,
    is_verified: false,
    created_at: new Date(),
    updated_at: new Date()
  };
};

export const createCompany = (data) => {
  const companyId = 'TL-' + crypto.randomBytes(4).toString('hex').toUpperCase();
  return {
    _id: new ObjectId(),
    role: 'company',
    company_name: data.company_name || '',
    company_id: companyId,
    email: data.email || '',
    phone: data.phone || '',
    password_hash: data.password_hash || '',
    industry: data.industry || '',
    description: data.description || '',
    website: data.website || '',
    location: data.location || '',
    logo_url: data.logo_url || '',
    is_verified: false,
    created_at: new Date(),
    updated_at: new Date()
  };
};

export const calculateProfileStrength = (candidate) => {
  let score = 0;
  if (candidate.name) score += 15;
  if (candidate.email) score += 10;
  if (candidate.phone) score += 10;
  if (candidate.skills && candidate.skills.length > 0) score += 20;
  if (candidate.education && candidate.education.length > 0) score += 15;
  if (candidate.experience_years > 0) score += 10;
  if (candidate.resume_file) score += 15;
  if (candidate.bio) score += 5;
  return Math.min(score, 100);
};
