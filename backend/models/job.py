"""Job and Application models."""
from datetime import datetime
from bson import ObjectId


def create_job(data, company_id):
    """Create a new job posting document."""
    return {
        '_id': ObjectId(),
        'company_id': company_id,
        'title': data.get('title', ''),
        'description': data.get('description', ''),
        'required_skills': data.get('required_skills', []),
        'min_experience': data.get('min_experience', 0),
        'max_experience': data.get('max_experience', 99),
        'location': data.get('location', ''),
        'salary_min': data.get('salary_min', 0),
        'salary_max': data.get('salary_max', 0),
        'job_type': data.get('job_type', 'Full-time'),
        'candidates_needed': data.get('candidates_needed', 10),
        'status': 'active',
        'applicants_count': 0,
        'shortlisted_count': 0,
        'created_at': datetime.utcnow(),
        'updated_at': datetime.utcnow()
    }


def create_application(candidate_id, job_id):
    """Create a new job application document."""
    return {
        '_id': ObjectId(),
        'candidate_id': candidate_id,
        'job_id': job_id,
        'ai_score': 0.0,
        'ai_breakdown': {},  # Detailed scoring breakdown
        'status': 'pending',  # pending, shortlisted, rejected
        'applied_at': datetime.utcnow(),
        'updated_at': datetime.utcnow()
    }
