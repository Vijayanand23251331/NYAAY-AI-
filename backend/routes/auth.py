"""Authentication routes — register, login, OTP."""
from flask import Blueprint, request, jsonify
from bson import ObjectId
from models.user import create_candidate, create_company
from services.auth_service import (
    hash_password, verify_password, generate_token,
    generate_otp, verify_otp
)

auth_bp = Blueprint('auth', __name__)


@auth_bp.route('/api/auth/send-otp', methods=['POST'])
def send_otp():
    """Send OTP to phone number."""
    data = request.get_json()
    phone = data.get('phone')
    if not phone:
        return jsonify({'error': 'Phone number is required'}), 400

    otp = generate_otp(phone)
    return jsonify({
        'message': 'OTP sent successfully',
        'debug_otp': otp  # Remove in production
    }), 200


@auth_bp.route('/api/auth/verify-otp', methods=['POST'])
def verify_otp_route():
    """Verify OTP code."""
    data = request.get_json()
    phone = data.get('phone')
    otp = data.get('otp')

    if not phone or not otp:
        return jsonify({'error': 'Phone and OTP are required'}), 400

    success, message = verify_otp(phone, otp)
    if success:
        return jsonify({'message': message, 'verified': True}), 200
    return jsonify({'error': message, 'verified': False}), 400


@auth_bp.route('/api/auth/register/candidate', methods=['POST'])
def register_candidate():
    """Register a new candidate."""
    from flask import current_app
    db = current_app.config['db']

    data = request.get_json()
    email = data.get('email', '').strip().lower()
    username = data.get('username', '').strip()
    password = data.get('password', '')
    name = data.get('name', '').strip()
    phone = data.get('phone', '').strip()

    # Validation
    if not email or not password or not name:
        return jsonify({'error': 'Name, email, and password are required'}), 400
    if len(password) < 6:
        return jsonify({'error': 'Password must be at least 6 characters'}), 400

    # Check if user exists
    existing = db.users.find_one({'email': email})
    if existing:
        return jsonify({'error': 'An account with this email already exists'}), 409

    # Create candidate
    candidate_data = {
        'name': name,
        'username': username or email.split('@')[0],
        'email': email,
        'phone': phone,
        'password_hash': hash_password(password),
    }
    candidate = create_candidate(candidate_data)
    db.users.insert_one(candidate)

    # Generate token
    token = generate_token(candidate['_id'], 'candidate')

    return jsonify({
        'message': 'Registration successful',
        'token': token,
        'user': {
            'id': str(candidate['_id']),
            'name': candidate['name'],
            'email': candidate['email'],
            'role': 'candidate',
            'username': candidate['username']
        }
    }), 201


@auth_bp.route('/api/auth/register/company', methods=['POST'])
def register_company():
    """Register a new company."""
    from flask import current_app
    db = current_app.config['db']

    data = request.get_json()
    email = data.get('email', '').strip().lower()
    company_name = data.get('company_name', '').strip()
    password = data.get('password', '')
    phone = data.get('phone', '').strip()
    industry = data.get('industry', '').strip()
    description = data.get('description', '').strip()

    # Validation
    if not email or not password or not company_name:
        return jsonify({'error': 'Company name, email, and password are required'}), 400
    if len(password) < 6:
        return jsonify({'error': 'Password must be at least 6 characters'}), 400

    # Check if company exists
    existing = db.users.find_one({'email': email})
    if existing:
        return jsonify({'error': 'An account with this email already exists'}), 409

    # Create company
    company_data = {
        'company_name': company_name,
        'email': email,
        'phone': phone,
        'password_hash': hash_password(password),
        'industry': industry,
        'description': description,
    }
    company = create_company(company_data)
    db.users.insert_one(company)

    # Generate token
    token = generate_token(company['_id'], 'company')

    return jsonify({
        'message': 'Registration successful',
        'token': token,
        'user': {
            'id': str(company['_id']),
            'company_name': company['company_name'],
            'company_id': company['company_id'],
            'email': company['email'],
            'role': 'company'
        }
    }), 201


@auth_bp.route('/api/auth/login', methods=['POST'])
def login():
    """Login for both candidates and companies."""
    from flask import current_app
    db = current_app.config['db']

    data = request.get_json()
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')

    if not email or not password:
        return jsonify({'error': 'Email and password are required'}), 400

    # Find user
    user = db.users.find_one({'email': email})
    if not user:
        return jsonify({'error': 'Invalid email or password'}), 401

    # Verify password
    if not verify_password(password, user['password_hash']):
        return jsonify({'error': 'Invalid email or password'}), 401

    # Generate token
    role = user.get('role', 'candidate')
    token = generate_token(user['_id'], role)

    user_data = {
        'id': str(user['_id']),
        'email': user['email'],
        'role': role,
    }

    if role == 'candidate':
        user_data['name'] = user.get('name', '')
        user_data['username'] = user.get('username', '')
    else:
        user_data['company_name'] = user.get('company_name', '')
        user_data['company_id'] = user.get('company_id', '')

    return jsonify({
        'message': 'Login successful',
        'token': token,
        'user': user_data
    }), 200
