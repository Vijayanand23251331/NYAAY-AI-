# Migration Guide: Python to JavaScript Backend

This guide explains how to switch from the Python/Flask backend to the Node.js/Express backend.

## Overview

The JavaScript backend (`backend-js/`) is a complete conversion of the Python backend (`backend/`) with:
- ✅ 100% feature parity
- ✅ Identical API endpoints
- ✅ Same database schema
- ✅ Compatible with existing frontend
- ✅ Same authentication flow
- ✅ Identical AI matching algorithm

## Quick Start

### Option 1: Run JavaScript Backend

```bash
# Install dependencies
cd backend-js
npm install

# Configure environment
cp .env.example .env
# Edit .env with your settings

# Start server
npm start
```

The server runs on `http://localhost:5000` (same as Python version)

### Option 2: Run Python Backend

```bash
# Install dependencies
cd backend
pip install -r requirements.txt

# Start server
python app.py
```

## Frontend Compatibility

The frontend works with both backends without any changes! Both backends:
- Use the same port (5000)
- Have identical API endpoints
- Return the same response formats
- Use the same authentication tokens

## Feature Comparison

| Feature | Python (Flask) | JavaScript (Node.js) |
|---------|---------------|---------------------|
| Web Framework | Flask | Express.js |
| Database Driver | PyMongo | MongoDB Native Driver |
| Password Hashing | bcrypt | bcrypt |
| JWT Tokens | PyJWT | jsonwebtoken |
| PDF Parsing | PyPDF2 | pdf-parse |
| NLP/TF-IDF | scikit-learn | natural |
| File Uploads | Flask built-in | multer |
| ZIP Creation | zipfile | archiver |
| CORS | Flask-CORS | cors |

## API Endpoints (Identical)

Both backends implement these endpoints:

### Authentication
- `POST /api/auth/register/candidate`
- `POST /api/auth/register/company`
- `POST /api/auth/login`
- `POST /api/auth/send-otp`
- `POST /api/auth/verify-otp`

### Candidate
- `GET /api/candidate/profile`
- `PUT /api/candidate/profile`
- `POST /api/candidate/resume`
- `GET /api/candidate/applications`
- `GET /api/candidate/dashboard`

### Company
- `GET /api/company/profile`
- `PUT /api/company/profile`
- `GET /api/company/dashboard`

### Jobs
- `POST /api/jobs`
- `GET /api/jobs`
- `GET /api/jobs/:id`
- `POST /api/jobs/:id/apply`
- `GET /api/jobs/:id/applicants`
- `POST /api/jobs/:id/shortlist`
- `GET /api/jobs/:id/download-resumes`
- `PUT /api/jobs/:id`

### CourtMate
- `GET /api/health`
- `POST /api/courtmate`
- `POST /api/similar-cases`

## Database Schema (Identical)

Both backends use the same MongoDB collections:

### users collection
```javascript
{
  _id: ObjectId,
  role: 'candidate' | 'company',
  // Candidate fields
  name: String,
  username: String,
  email: String,
  phone: String,
  password_hash: String,
  skills: [String],
  education: [Object],
  experience_years: Number,
  location: String,
  bio: String,
  resume_file: String,
  resume_data: Object,
  profile_strength: Number,
  // Company fields
  company_name: String,
  company_id: String,
  industry: String,
  description: String,
  website: String,
  logo_url: String,
  // Common
  is_verified: Boolean,
  created_at: Date,
  updated_at: Date
}
```

### jobs collection
```javascript
{
  _id: ObjectId,
  company_id: String,
  title: String,
  description: String,
  required_skills: [String],
  min_experience: Number,
  max_experience: Number,
  location: String,
  salary_min: Number,
  salary_max: Number,
  job_type: String,
  candidates_needed: Number,
  status: String,
  applicants_count: Number,
  shortlisted_count: Number,
  created_at: Date,
  updated_at: Date
}
```

### applications collection
```javascript
{
  _id: ObjectId,
  candidate_id: String,
  job_id: String,
  ai_score: Number,
  ai_breakdown: Object,
  status: 'pending' | 'shortlisted' | 'rejected',
  applied_at: Date,
  updated_at: Date
}
```

## Configuration

### Python (.env)
```
SECRET_KEY=your-secret-key
JWT_SECRET=your-jwt-secret
MONGO_URI=mongodb://localhost:27017/
MONGO_DB_NAME=talent_lens
```

### JavaScript (.env)
```
SECRET_KEY=your-secret-key
JWT_SECRET=your-jwt-secret
MONGO_URI=mongodb://localhost:27017/
MONGO_DB_NAME=talent_lens
PORT=5000
```

## Migration Steps

### 1. Data Migration (if needed)
If you have existing data in MongoDB from the Python backend, no migration is needed! The JavaScript backend uses the same database schema.

### 2. Switch Backend
```bash
# Stop Python backend (Ctrl+C)

# Start JavaScript backend
cd backend-js
npm install
npm start
```

### 3. Test Frontend
Open `http://localhost:5000` in your browser. Everything should work identically.

## Development

### Python Backend
```bash
cd backend
python app.py
```

### JavaScript Backend
```bash
cd backend-js
npm run dev  # Auto-reload on changes
```

## Production Deployment

### Python (Flask)
```bash
# Use gunicorn or uwsgi
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

### JavaScript (Node.js)
```bash
# Use PM2 or similar
pm2 start server.js
```

## Troubleshooting

### Port Already in Use
Make sure only one backend is running at a time.

### MongoDB Connection Failed
Both backends fall back to in-memory storage if MongoDB is unavailable.

### File Upload Issues
Ensure the `uploads/` directory exists and has write permissions.

### JWT Token Issues
Make sure `JWT_SECRET` is the same in both backends if switching between them.

## Performance Notes

- JavaScript backend may handle concurrent requests better due to Node.js async nature
- Python backend may have slightly better NLP accuracy with scikit-learn
- Both backends have similar response times for most operations
- File upload performance is comparable

## Choosing Between Backends

### Use Python Backend if:
- Your team is more familiar with Python
- You need scikit-learn's advanced ML features
- You're already using Python for other services

### Use JavaScript Backend if:
- Your team is more familiar with JavaScript/Node.js
- You want a unified JavaScript stack (frontend + backend)
- You need better WebSocket support (future feature)
- You prefer npm ecosystem

## Support

Both backends are fully supported and maintained. Choose based on your team's expertise and preferences!
