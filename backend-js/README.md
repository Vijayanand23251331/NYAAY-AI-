# NYAAY AI / CourtMate - Node.js Backend

This is the JavaScript/Node.js version of the backend, converted from Python/Flask while maintaining 100% feature parity.

## Features

- **Authentication**: JWT-based auth with OTP verification
- **User Management**: Separate candidate and company profiles
- **Resume Analysis**: AI-powered resume parsing and skill extraction
- **Job Matching**: Intelligent candidate-job matching with scoring
- **CourtMate API**: Legal case search and chatbot endpoints
- **File Uploads**: PDF resume handling with multer
- **Database**: MongoDB with in-memory fallback

## Installation

```bash
cd backend-js
npm install
```

## Configuration

Create a `.env` file (copy from `.env.example`):

```bash
cp .env.example .env
```

Edit `.env` with your settings:
- `MONGO_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT tokens
- `PORT`: Server port (default: 5000)

## Running

### Development mode (with auto-reload):
```bash
npm run dev
```

### Production mode:
```bash
npm start
```

The server will start at `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/register/candidate` - Register candidate
- `POST /api/auth/register/company` - Register company
- `POST /api/auth/login` - Login
- `POST /api/auth/send-otp` - Send OTP
- `POST /api/auth/verify-otp` - Verify OTP

### Candidate
- `GET /api/candidate/profile` - Get profile
- `PUT /api/candidate/profile` - Update profile
- `POST /api/candidate/resume` - Upload resume
- `GET /api/candidate/applications` - Get applications
- `GET /api/candidate/dashboard` - Dashboard stats

### Company
- `GET /api/company/profile` - Get profile
- `PUT /api/company/profile` - Update profile
- `GET /api/company/dashboard` - Dashboard stats

### Jobs
- `POST /api/jobs` - Create job
- `GET /api/jobs` - List jobs (with filters)
- `GET /api/jobs/:id` - Get job details
- `POST /api/jobs/:id/apply` - Apply to job
- `GET /api/jobs/:id/applicants` - Get applicants (company only)
- `POST /api/jobs/:id/shortlist` - AI shortlist candidates
- `GET /api/jobs/:id/download-resumes` - Download resumes as ZIP
- `PUT /api/jobs/:id` - Update job

### CourtMate
- `GET /api/health` - Health check
- `POST /api/courtmate` - Chatbot endpoint
- `POST /api/similar-cases` - Find similar legal cases

## Project Structure

```
backend-js/
├── config/
│   └── config.js          # Configuration
├── db/
│   └── connection.js      # Database connection
├── middleware/
│   └── authMiddleware.js  # JWT authentication
├── models/
│   ├── user.js           # User models
│   └── job.js            # Job models
├── routes/
│   ├── auth.js           # Auth routes
│   ├── candidate.js      # Candidate routes
│   ├── company.js        # Company routes
│   └── jobs.js           # Job routes
├── services/
│   ├── authService.js    # Auth logic
│   ├── aiEngine.js       # AI matching engine
│   └── resumeParser.js   # PDF parsing
├── uploads/              # Resume uploads
├── server.js             # Main server
├── package.json
└── .env.example
```

## Differences from Python Version

While functionality is identical, the JavaScript version uses:
- Express.js instead of Flask
- Native MongoDB driver instead of PyMongo
- bcrypt for password hashing (same as Python)
- jsonwebtoken for JWT (same as Python)
- pdf-parse for PDF parsing (instead of PyPDF2)
- natural for NLP/TF-IDF (instead of scikit-learn)
- multer for file uploads (instead of Flask file handling)
- archiver for ZIP creation (instead of Python zipfile)

## Notes

- The frontend remains unchanged and works with both backends
- All API endpoints are identical
- Database schema is identical
- Authentication flow is identical
- AI scoring algorithm produces the same results
