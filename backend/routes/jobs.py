"""Job routes — CRUD, applications, AI shortlisting."""
import os
import zipfile
import io
from flask import Blueprint, request, jsonify, current_app, g, send_file
from bson import ObjectId
from datetime import datetime
from middleware.auth_middleware import token_required, role_required
from models.job import create_job, create_application
from services.ai_engine import calculate_match_score, rank_candidates, shortlist_candidates

jobs_bp = Blueprint('jobs', __name__)


@jobs_bp.route('/api/jobs', methods=['POST'])
@token_required
@role_required('company')
def post_job():
    """Post a new job vacancy."""
    db = current_app.config['db']
    data = request.get_json()

    # Validation
    if not data.get('title'):
        return jsonify({'error': 'Job title is required'}), 400
    if not data.get('required_skills') or len(data['required_skills']) == 0:
        return jsonify({'error': 'At least one required skill is needed'}), 400

    job = create_job(data, g.user_id)
    db.jobs.insert_one(job)

    return jsonify({
        'message': 'Job posted successfully',
        'job': {
            'id': str(job['_id']),
            'title': job['title'],
            'company_id': g.user_id,
            'status': 'active'
        }
    }), 201


@jobs_bp.route('/api/jobs', methods=['GET'])
def list_jobs():
    """List all active jobs with optional filters."""
    db = current_app.config['db']

    # Build filter
    query = {'status': 'active'}

    # Filter by skills
    skills = request.args.get('skills')
    if skills:
        skill_list = [s.strip().lower() for s in skills.split(',')]
        query['required_skills'] = {'$in': skill_list}

    # Filter by location
    location = request.args.get('location')
    if location:
        query['location'] = {'$regex': location, '$options': 'i'}

    # Filter by experience
    min_exp = request.args.get('min_experience')
    if min_exp:
        query['min_experience'] = {'$lte': int(min_exp)}

    # Filter by salary
    min_salary = request.args.get('min_salary')
    if min_salary:
        query['salary_max'] = {'$gte': int(min_salary)}

    # Search by title
    search = request.args.get('search')
    if search:
        query['title'] = {'$regex': search, '$options': 'i'}

    jobs = list(db.jobs.find(query).sort('created_at', -1).limit(50))

    result = []
    for job in jobs:
        company = db.users.find_one({'_id': ObjectId(job['company_id'])})
        result.append({
            'id': str(job['_id']),
            'title': job.get('title', ''),
            'description': job.get('description', ''),
            'required_skills': job.get('required_skills', []),
            'min_experience': job.get('min_experience', 0),
            'max_experience': job.get('max_experience', 99),
            'location': job.get('location', ''),
            'salary_min': job.get('salary_min', 0),
            'salary_max': job.get('salary_max', 0),
            'job_type': job.get('job_type', 'Full-time'),
            'candidates_needed': job.get('candidates_needed', 10),
            'applicants_count': job.get('applicants_count', 0),
            'company_name': company.get('company_name', 'Unknown') if company else 'Unknown',
            'company_id': job.get('company_id', ''),
            'created_at': job.get('created_at', '').isoformat() if job.get('created_at') else ''
        })

    return jsonify(result), 200


@jobs_bp.route('/api/jobs/<job_id>', methods=['GET'])
def get_job(job_id):
    """Get job details."""
    db = current_app.config['db']
    try:
        job = db.jobs.find_one({'_id': ObjectId(job_id)})
    except Exception:
        return jsonify({'error': 'Invalid job ID'}), 400

    if not job:
        return jsonify({'error': 'Job not found'}), 404

    company = db.users.find_one({'_id': ObjectId(job['company_id'])})

    return jsonify({
        'id': str(job['_id']),
        'title': job.get('title', ''),
        'description': job.get('description', ''),
        'required_skills': job.get('required_skills', []),
        'min_experience': job.get('min_experience', 0),
        'max_experience': job.get('max_experience', 99),
        'location': job.get('location', ''),
        'salary_min': job.get('salary_min', 0),
        'salary_max': job.get('salary_max', 0),
        'job_type': job.get('job_type', 'Full-time'),
        'candidates_needed': job.get('candidates_needed', 10),
        'applicants_count': job.get('applicants_count', 0),
        'company_name': company.get('company_name', 'Unknown') if company else 'Unknown',
        'company_industry': company.get('industry', '') if company else '',
        'company_location': company.get('location', '') if company else '',
        'created_at': job.get('created_at', '').isoformat() if job.get('created_at') else ''
    }), 200


@jobs_bp.route('/api/jobs/<job_id>/apply', methods=['POST'])
@token_required
@role_required('candidate')
def apply_job(job_id):
    """Apply to a job."""
    db = current_app.config['db']

    try:
        job = db.jobs.find_one({'_id': ObjectId(job_id)})
    except Exception:
        return jsonify({'error': 'Invalid job ID'}), 400

    if not job:
        return jsonify({'error': 'Job not found'}), 404

    if job.get('status') != 'active':
        return jsonify({'error': 'This job is no longer accepting applications'}), 400

    # Check if already applied
    existing = db.applications.find_one({
        'candidate_id': g.user_id,
        'job_id': job_id
    })
    if existing:
        return jsonify({'error': 'You have already applied to this job'}), 409

    # Get candidate resume data for scoring
    candidate = db.users.find_one({'_id': ObjectId(g.user_id)})
    if not candidate:
        return jsonify({'error': 'Candidate not found'}), 404

    # Calculate AI score
    score, breakdown = calculate_match_score(candidate.get('resume_data'), job)

    # Create application
    application = create_application(g.user_id, job_id)
    application['ai_score'] = score
    application['ai_breakdown'] = breakdown
    db.applications.insert_one(application)

    # Update applicant count
    db.jobs.update_one(
        {'_id': ObjectId(job_id)},
        {'$inc': {'applicants_count': 1}}
    )

    return jsonify({
        'message': 'Application submitted successfully',
        'ai_score': score,
        'application_id': str(application['_id'])
    }), 201


@jobs_bp.route('/api/jobs/<job_id>/applicants', methods=['GET'])
@token_required
@role_required('company')
def get_applicants(job_id):
    """Get all applicants for a job with AI scores."""
    db = current_app.config['db']

    try:
        job = db.jobs.find_one({'_id': ObjectId(job_id)})
    except Exception:
        return jsonify({'error': 'Invalid job ID'}), 400

    if not job:
        return jsonify({'error': 'Job not found'}), 404

    # Verify ownership
    if job.get('company_id') != g.user_id:
        return jsonify({'error': 'Access denied'}), 403

    applications = list(db.applications.find({'job_id': job_id}).sort('ai_score', -1))

    result = []
    for app in applications:
        candidate = db.users.find_one({'_id': ObjectId(app['candidate_id'])})
        if candidate:
            result.append({
                'application_id': str(app['_id']),
                'candidate_id': str(candidate['_id']),
                'name': candidate.get('name', 'Unknown'),
                'email': candidate.get('email', ''),
                'skills': candidate.get('skills', []),
                'experience_years': candidate.get('experience_years', 0),
                'ai_score': app.get('ai_score', 0),
                'ai_breakdown': app.get('ai_breakdown', {}),
                'status': app.get('status', 'pending'),
                'has_resume': bool(candidate.get('resume_file')),
                'applied_at': app.get('applied_at', '').isoformat() if app.get('applied_at') else ''
            })

    return jsonify(result), 200


@jobs_bp.route('/api/jobs/<job_id>/shortlist', methods=['POST'])
@token_required
@role_required('company')
def shortlist(job_id):
    """AI-powered shortlisting of candidates."""
    db = current_app.config['db']

    try:
        job = db.jobs.find_one({'_id': ObjectId(job_id)})
    except Exception:
        return jsonify({'error': 'Invalid job ID'}), 400

    if not job:
        return jsonify({'error': 'Job not found'}), 404

    if job.get('company_id') != g.user_id:
        return jsonify({'error': 'Access denied'}), 403

    # Get custom count or use job default
    data = request.get_json() or {}
    count = data.get('count', job.get('candidates_needed', 10))

    # Get all pending applications
    applications = list(db.applications.find({
        'job_id': job_id,
        'status': 'pending'
    }))

    if not applications:
        return jsonify({'error': 'No pending applications to shortlist'}), 400

    # Get candidate data
    candidates = []
    for app in applications:
        candidate = db.users.find_one({'_id': ObjectId(app['candidate_id'])})
        if candidate:
            candidates.append(candidate)

    # Rank candidates
    ranked = rank_candidates(candidates, job)

    # Shortlist top N
    shortlisted, rejected = shortlist_candidates(ranked, count)

    # Update application statuses
    for s in shortlisted:
        db.applications.update_one(
            {'candidate_id': s['candidate_id'], 'job_id': job_id},
            {'$set': {
                'status': 'shortlisted',
                'ai_score': s['score'],
                'ai_breakdown': s['breakdown'],
                'updated_at': datetime.utcnow()
            }}
        )
    for r in rejected:
        db.applications.update_one(
            {'candidate_id': r['candidate_id'], 'job_id': job_id},
            {'$set': {
                'status': 'rejected',
                'ai_score': r['score'],
                'ai_breakdown': r['breakdown'],
                'updated_at': datetime.utcnow()
            }}
        )

    # Update job shortlisted count
    db.jobs.update_one(
        {'_id': ObjectId(job_id)},
        {'$set': {'shortlisted_count': len(shortlisted)}}
    )

    return jsonify({
        'message': f'Shortlisted {len(shortlisted)} candidates out of {len(ranked)}',
        'shortlisted': shortlisted,
        'rejected': rejected
    }), 200


@jobs_bp.route('/api/jobs/<job_id>/download-resumes', methods=['GET'])
@token_required
@role_required('company')
def download_resumes(job_id):
    """Download shortlisted candidates' resumes as a ZIP file."""
    db = current_app.config['db']

    try:
        job = db.jobs.find_one({'_id': ObjectId(job_id)})
    except Exception:
        return jsonify({'error': 'Invalid job ID'}), 400

    if not job or job.get('company_id') != g.user_id:
        return jsonify({'error': 'Access denied'}), 403

    # Get shortlisted applications
    applications = list(db.applications.find({
        'job_id': job_id,
        'status': 'shortlisted'
    }))

    if not applications:
        return jsonify({'error': 'No shortlisted candidates'}), 404

    upload_dir = current_app.config.get('UPLOAD_FOLDER',
                                         os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'uploads'))

    # Create ZIP in memory
    zip_buffer = io.BytesIO()
    with zipfile.ZipFile(zip_buffer, 'w', zipfile.ZIP_DEFLATED) as zf:
        for app in applications:
            candidate = db.users.find_one({'_id': ObjectId(app['candidate_id'])})
            if candidate and candidate.get('resume_file'):
                filepath = os.path.join(upload_dir, candidate['resume_file'])
                if os.path.exists(filepath):
                    name = f"{candidate.get('name', 'unknown')}_{candidate['resume_file']}"
                    zf.write(filepath, name)

    zip_buffer.seek(0)
    return send_file(
        zip_buffer,
        mimetype='application/zip',
        as_attachment=True,
        download_name=f'shortlisted_resumes_{job_id}.zip'
    )


@jobs_bp.route('/api/jobs/<job_id>', methods=['PUT'])
@token_required
@role_required('company')
def update_job(job_id):
    """Update a job posting."""
    db = current_app.config['db']

    try:
        job = db.jobs.find_one({'_id': ObjectId(job_id)})
    except Exception:
        return jsonify({'error': 'Invalid job ID'}), 400

    if not job or job.get('company_id') != g.user_id:
        return jsonify({'error': 'Access denied'}), 403

    data = request.get_json()
    update_fields = {}
    allowed = ['title', 'description', 'required_skills', 'min_experience',
               'max_experience', 'location', 'salary_min', 'salary_max',
               'job_type', 'candidates_needed', 'status']
    for field in allowed:
        if field in data:
            update_fields[field] = data[field]

    update_fields['updated_at'] = datetime.utcnow()

    db.jobs.update_one(
        {'_id': ObjectId(job_id)},
        {'$set': update_fields}
    )

    return jsonify({'message': 'Job updated'}), 200
