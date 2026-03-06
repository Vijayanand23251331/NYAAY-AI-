"""Candidate routes — profile, resume upload, applications, dashboard."""
import os
from flask import Blueprint, request, jsonify, current_app, g
from bson import ObjectId
from datetime import datetime
from middleware.auth_middleware import token_required, role_required
from services.resume_parser import extract_text_from_pdf, get_full_text
from services.ai_engine import analyze_resume
from models.user import calculate_profile_strength

candidate_bp = Blueprint('candidate', __name__)


@candidate_bp.route('/api/candidate/profile', methods=['GET'])
@token_required
@role_required('candidate')
def get_profile():
    """Get candidate profile."""
    db = current_app.config['db']
    user = db.users.find_one({'_id': ObjectId(g.user_id)})
    if not user:
        return jsonify({'error': 'User not found'}), 404

    profile = {
        'id': str(user['_id']),
        'name': user.get('name', ''),
        'username': user.get('username', ''),
        'email': user.get('email', ''),
        'phone': user.get('phone', ''),
        'skills': user.get('skills', []),
        'education': user.get('education', []),
        'experience_years': user.get('experience_years', 0),
        'location': user.get('location', ''),
        'bio': user.get('bio', ''),
        'profile_strength': calculate_profile_strength(user),
        'resume_data': user.get('resume_data'),
        'has_resume': user.get('resume_file') is not None,
    }
    return jsonify(profile), 200


@candidate_bp.route('/api/candidate/profile', methods=['PUT'])
@token_required
@role_required('candidate')
def update_profile():
    """Update candidate profile."""
    db = current_app.config['db']
    data = request.get_json()

    update_fields = {}
    allowed = ['name', 'username', 'phone', 'skills', 'education',
               'experience_years', 'location', 'bio']
    for field in allowed:
        if field in data:
            update_fields[field] = data[field]

    update_fields['updated_at'] = datetime.utcnow()

    db.users.update_one(
        {'_id': ObjectId(g.user_id)},
        {'$set': update_fields}
    )

    # Recalculate profile strength
    user = db.users.find_one({'_id': ObjectId(g.user_id)})
    strength = calculate_profile_strength(user)
    db.users.update_one(
        {'_id': ObjectId(g.user_id)},
        {'$set': {'profile_strength': strength}}
    )

    return jsonify({'message': 'Profile updated', 'profile_strength': strength}), 200


@candidate_bp.route('/api/candidate/resume', methods=['POST'])
@token_required
@role_required('candidate')
def upload_resume():
    """Upload and parse resume PDF."""
    db = current_app.config['db']

    if 'resume' not in request.files:
        return jsonify({'error': 'No resume file uploaded'}), 400

    file = request.files['resume']
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400

    if not file.filename.lower().endswith('.pdf'):
        return jsonify({'error': 'Only PDF files are allowed'}), 400

    # Save file
    upload_dir = current_app.config.get('UPLOAD_FOLDER',
                                         os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'uploads'))
    os.makedirs(upload_dir, exist_ok=True)
    filename = f"{g.user_id}_{file.filename}"
    filepath = os.path.join(upload_dir, filename)
    file.save(filepath)

    # Parse resume
    text_lines = extract_text_from_pdf(filepath)
    full_text = get_full_text(text_lines)

    if not full_text.strip():
        return jsonify({'error': 'Could not extract text from PDF. Please ensure it is not scanned/image-based.'}), 400

    # AI analysis
    resume_data = analyze_resume(full_text)

    # Update user record
    db.users.update_one(
        {'_id': ObjectId(g.user_id)},
        {'$set': {
            'resume_file': filename,
            'resume_data': resume_data,
            'skills': resume_data.get('skills', []),
            'experience_years': resume_data.get('experience_years', 0),
            'education': resume_data.get('education', []),
            'updated_at': datetime.utcnow()
        }}
    )

    # Recalculate profile strength
    user = db.users.find_one({'_id': ObjectId(g.user_id)})
    strength = calculate_profile_strength(user)
    db.users.update_one({'_id': ObjectId(g.user_id)}, {'$set': {'profile_strength': strength}})

    return jsonify({
        'message': 'Resume uploaded and analyzed successfully',
        'resume_data': resume_data,
        'profile_strength': strength
    }), 200


@candidate_bp.route('/api/candidate/applications', methods=['GET'])
@token_required
@role_required('candidate')
def get_applications():
    """Get all applications for the candidate."""
    db = current_app.config['db']

    applications = list(db.applications.find(
        {'candidate_id': g.user_id}
    ).sort('applied_at', -1))

    result = []
    for app in applications:
        job = db.jobs.find_one({'_id': ObjectId(app['job_id'])})
        company = None
        if job:
            company = db.users.find_one({'_id': ObjectId(job['company_id'])})

        result.append({
            'id': str(app['_id']),
            'job_id': str(app['job_id']),
            'job_title': job.get('title', 'Unknown') if job else 'Unknown',
            'company_name': company.get('company_name', 'Unknown') if company else 'Unknown',
            'ai_score': app.get('ai_score', 0),
            'status': app.get('status', 'pending'),
            'applied_at': app.get('applied_at', '').isoformat() if app.get('applied_at') else ''
        })

    return jsonify(result), 200


@candidate_bp.route('/api/candidate/dashboard', methods=['GET'])
@token_required
@role_required('candidate')
def dashboard():
    """Get candidate dashboard analytics."""
    db = current_app.config['db']

    user = db.users.find_one({'_id': ObjectId(g.user_id)})
    applications = list(db.applications.find({'candidate_id': g.user_id}))

    total_apps = len(applications)
    shortlisted = len([a for a in applications if a.get('status') == 'shortlisted'])
    rejected = len([a for a in applications if a.get('status') == 'rejected'])
    pending = len([a for a in applications if a.get('status') == 'pending'])

    avg_score = 0
    if applications:
        scores = [a.get('ai_score', 0) for a in applications if a.get('ai_score', 0) > 0]
        avg_score = round(sum(scores) / len(scores), 1) if scores else 0

    return jsonify({
        'profile_strength': calculate_profile_strength(user) if user else 0,
        'total_applications': total_apps,
        'shortlisted': shortlisted,
        'rejected': rejected,
        'pending': pending,
        'average_score': avg_score,
        'resume_uploaded': bool(user.get('resume_file')) if user else False,
        'skills_count': len(user.get('skills', [])) if user else 0
    }), 200
