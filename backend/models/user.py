"""User models for Candidate and Company."""
from datetime import datetime
from bson import ObjectId


def create_candidate(data):
    """Create a new candidate document."""
    return {
        '_id': ObjectId(),
        'role': 'candidate',
        'name': data.get('name', ''),
        'username': data.get('username', ''),
        'email': data.get('email', ''),
        'phone': data.get('phone', ''),
        'password_hash': data.get('password_hash', ''),
        'skills': data.get('skills', []),
        'education': data.get('education', []),
        'experience_years': data.get('experience_years', 0),
        'location': data.get('location', ''),
        'bio': data.get('bio', ''),
        'resume_file': None,
        'resume_data': None,  # AI-parsed resume data
        'profile_strength': 0,
        'is_verified': False,
        'created_at': datetime.utcnow(),
        'updated_at': datetime.utcnow()
    }


def create_company(data):
    """Create a new company document."""
    import uuid
    company_id = 'TL-' + uuid.uuid4().hex[:8].upper()
    return {
        '_id': ObjectId(),
        'role': 'company',
        'company_name': data.get('company_name', ''),
        'company_id': company_id,
        'email': data.get('email', ''),
        'phone': data.get('phone', ''),
        'password_hash': data.get('password_hash', ''),
        'industry': data.get('industry', ''),
        'description': data.get('description', ''),
        'website': data.get('website', ''),
        'location': data.get('location', ''),
        'logo_url': data.get('logo_url', ''),
        'is_verified': False,
        'created_at': datetime.utcnow(),
        'updated_at': datetime.utcnow()
    }


def calculate_profile_strength(candidate):
    """Calculate profile completion strength (0-100)."""
    score = 0
    if candidate.get('name'): score += 15
    if candidate.get('email'): score += 10
    if candidate.get('phone'): score += 10
    if candidate.get('skills') and len(candidate['skills']) > 0: score += 20
    if candidate.get('education') and len(candidate['education']) > 0: score += 15
    if candidate.get('experience_years', 0) > 0: score += 10
    if candidate.get('resume_file'): score += 15
    if candidate.get('bio'): score += 5
    return min(score, 100)
