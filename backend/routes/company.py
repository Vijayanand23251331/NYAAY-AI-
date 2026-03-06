"""Company routes — profile and dashboard."""
from flask import Blueprint, request, jsonify, current_app, g
from bson import ObjectId
from datetime import datetime
from middleware.auth_middleware import token_required, role_required

company_bp = Blueprint('company', __name__)


@company_bp.route('/api/company/profile', methods=['GET'])
@token_required
@role_required('company')
def get_profile():
    """Get company profile."""
    db = current_app.config['db']
    user = db.users.find_one({'_id': ObjectId(g.user_id)})
    if not user:
        return jsonify({'error': 'Company not found'}), 404

    return jsonify({
        'id': str(user['_id']),
        'company_name': user.get('company_name', ''),
        'company_id': user.get('company_id', ''),
        'email': user.get('email', ''),
        'phone': user.get('phone', ''),
        'industry': user.get('industry', ''),
        'description': user.get('description', ''),
        'website': user.get('website', ''),
        'location': user.get('location', ''),
    }), 200


@company_bp.route('/api/company/profile', methods=['PUT'])
@token_required
@role_required('company')
def update_profile():
    """Update company profile."""
    db = current_app.config['db']
    data = request.get_json()

    update_fields = {}
    allowed = ['company_name', 'phone', 'industry', 'description',
               'website', 'location']
    for field in allowed:
        if field in data:
            update_fields[field] = data[field]

    update_fields['updated_at'] = datetime.utcnow()

    db.users.update_one(
        {'_id': ObjectId(g.user_id)},
        {'$set': update_fields}
    )

    return jsonify({'message': 'Profile updated'}), 200


@company_bp.route('/api/company/dashboard', methods=['GET'])
@token_required
@role_required('company')
def dashboard():
    """Get company dashboard analytics."""
    db = current_app.config['db']

    # Get all jobs by this company
    jobs = list(db.jobs.find({'company_id': g.user_id}))
    job_ids = [str(j['_id']) for j in jobs]

    # Get all applications for these jobs
    applications = list(db.applications.find({'job_id': {'$in': job_ids}}))

    total_jobs = len(jobs)
    active_jobs = len([j for j in jobs if j.get('status') == 'active'])
    total_applicants = len(applications)
    shortlisted = len([a for a in applications if a.get('status') == 'shortlisted'])
    rejected = len([a for a in applications if a.get('status') == 'rejected'])
    pending = len([a for a in applications if a.get('status') == 'pending'])

    # Per-job breakdown
    job_stats = []
    for job in jobs:
        jid = str(job['_id'])
        job_apps = [a for a in applications if a.get('job_id') == jid]
        job_stats.append({
            'job_id': jid,
            'title': job.get('title', ''),
            'status': job.get('status', ''),
            'applicants': len(job_apps),
            'shortlisted': len([a for a in job_apps if a.get('status') == 'shortlisted']),
            'candidates_needed': job.get('candidates_needed', 0)
        })

    return jsonify({
        'total_jobs': total_jobs,
        'active_jobs': active_jobs,
        'total_applicants': total_applicants,
        'shortlisted': shortlisted,
        'rejected': rejected,
        'pending': pending,
        'job_stats': job_stats
    }), 200
