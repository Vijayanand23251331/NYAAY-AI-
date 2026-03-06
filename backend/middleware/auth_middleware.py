"""JWT authentication middleware."""
from functools import wraps
from flask import request, jsonify, g
from services.auth_service import decode_token


def token_required(f):
    """Decorator to protect routes with JWT authentication."""
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None

        # Get token from Authorization header
        auth_header = request.headers.get('Authorization', '')
        if auth_header.startswith('Bearer '):
            token = auth_header.split(' ')[1]

        if not token:
            return jsonify({'error': 'Authentication token is missing'}), 401

        # Decode token
        payload = decode_token(token)
        if payload is None:
            return jsonify({'error': 'Invalid or expired token'}), 401

        # Store user info in flask g object
        g.user_id = payload['user_id']
        g.user_role = payload['role']

        return f(*args, **kwargs)

    return decorated


def role_required(role):
    """Decorator to restrict access to specific roles."""
    def decorator(f):
        @wraps(f)
        def decorated(*args, **kwargs):
            if g.user_role != role:
                return jsonify({'error': 'Access denied. Insufficient permissions.'}), 403
            return f(*args, **kwargs)
        return decorated
    return decorator
