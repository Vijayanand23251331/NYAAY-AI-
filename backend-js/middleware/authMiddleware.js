import { decodeToken } from '../services/authService.js';

export const tokenRequired = (req, res, next) => {
  let token = null;
  
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  }
  
  if (!token) {
    return res.status(401).json({ error: 'Authentication token is missing' });
  }
  
  const payload = decodeToken(token);
  if (!payload) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
  
  req.userId = payload.user_id;
  req.userRole = payload.role;
  
  next();
};

export const roleRequired = (role) => {
  return (req, res, next) => {
    if (req.userRole !== role) {
      return res.status(403).json({ error: 'Access denied. Insufficient permissions.' });
    }
    next();
  };
};
