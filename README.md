# NYAAY AI / CourtMate - Legal Intelligence Platform

A full-stack web application for legal case management, AI-powered talent matching, and legal assistance.

## 🎉 Now Available in Two Backends!

This project now includes **both Python and JavaScript backends** with 100% feature parity. Choose the one that fits your stack!

## Project Structure

```
.
├── backend/              # Python/Flask backend (original)
├── backend-js/           # JavaScript/Node.js backend (new)
├── frontend/             # HTML/CSS/JavaScript frontend
├── MIGRATION_GUIDE.md    # Detailed migration guide
├── CONVERSION_SUMMARY.md # Conversion details
├── README_CONVERSION.md  # Conversion overview
├── start-backend.sh      # Linux/Mac launcher
└── start-backend.bat     # Windows launcher
```

## Features

### 🔐 Authentication System
- User registration (Candidate & Company)
- JWT-based authentication
- OTP verification
- Role-based access control

### 👤 User Management
- Candidate profiles with resume upload
- Company profiles with job posting
- Profile strength calculation
- Dashboard analytics

### 🤖 AI-Powered Matching
- Resume parsing and analysis
- Skill extraction (200+ skills)
- Experience and education parsing
- Intelligent candidate-job matching
- Automated shortlisting with scoring

### 💼 Job Management
- Job posting and management
- Advanced job search with filters
- Application tracking
- Bulk resume download

### ⚖️ CourtMate Features
- Legal chatbot
- Similar case search
- Indian legal case database

## Quick Start

### Option 1: Use Launcher Scripts

**Windows:**
```bash
start-backend.bat
```

**Linux/Mac:**
```bash
chmod +x start-backend.sh
./start-backend.sh
```

Then choose:
1. JavaScript backend (Node.js)
2. Python backend (Flask)

### Option 2: Manual Start

**JavaScript Backend:**
```bash
cd backend-js
npm install
cp .env.example .env
npm start
```

**Python Backend:**
```bash
cd backend
pip install -r requirements.txt
python app.py
```

Both run on `http://localhost:5000`

## Technology Stack

### Frontend
- HTML5, CSS3, JavaScript (ES6+)
- Responsive design
- No framework dependencies

### Backend Options

#### JavaScript (Node.js)
- Express.js
- MongoDB
- jsonwebtoken + bcrypt
- pdf-parse
- natural (NLP)
- multer (file upload)

#### Python (Flask)
- Flask
- PyMongo
- PyJWT + bcrypt
- PyPDF2
- scikit-learn (NLP)
- Flask file handling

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
- `GET /api/jobs/:id/applicants` - Get applicants
- `POST /api/jobs/:id/shortlist` - AI shortlist
- `GET /api/jobs/:id/download-resumes` - Download resumes
- `PUT /api/jobs/:id` - Update job

### CourtMate
- `GET /api/health` - Health check
- `POST /api/courtmate` - Chatbot
- `POST /api/similar-cases` - Find similar cases

## Configuration

Create a `.env` file in your chosen backend directory:

```env
SECRET_KEY=your-secret-key
JWT_SECRET=your-jwt-secret
JWT_EXPIRY_HOURS=24
MONGO_URI=mongodb://localhost:27017/
MONGO_DB_NAME=talent_lens
CORS_ORIGINS=*
OTP_EXPIRY_MINUTES=5
PORT=5000
```

## Database

Uses MongoDB with the following collections:
- `users` - Candidates and companies
- `jobs` - Job postings
- `applications` - Job applications

Both backends include an in-memory fallback if MongoDB is unavailable.

## AI Matching Algorithm

The AI engine scores candidates based on:
- **Skill Match (40%)** - Required skills vs candidate skills
- **Experience Match (30%)** - Years of experience
- **Education Match (15%)** - Education level
- **Project Relevance (15%)** - TF-IDF similarity

Scores range from 0-100 with detailed breakdowns.

## Features Comparison

| Feature | Python | JavaScript |
|---------|--------|------------|
| All API Endpoints | ✅ | ✅ |
| JWT Authentication | ✅ | ✅ |
| Resume Parsing | ✅ | ✅ |
| AI Matching | ✅ | ✅ |
| File Upload | ✅ | ✅ |
| MongoDB Support | ✅ | ✅ |
| In-Memory Fallback | ✅ | ✅ |
| CourtMate API | ✅ | ✅ |

Both backends are 100% feature-compatible!

## Development

### JavaScript Backend
```bash
cd backend-js
npm run dev  # Auto-reload with nodemon
```

### Python Backend
```bash
cd backend
python app.py  # Debug mode enabled
```

## Testing

1. Start your chosen backend
2. Open `http://localhost:5000`
3. Register as candidate or company
4. Test features:
   - Upload resume (candidate)
   - Post job (company)
   - Apply to jobs (candidate)
   - View applicants (company)
   - AI shortlisting (company)
   - CourtMate chatbot

## Documentation

- **MIGRATION_GUIDE.md** - Complete migration guide
- **CONVERSION_SUMMARY.md** - Conversion details
- **README_CONVERSION.md** - Conversion overview
- **backend-js/README.md** - JavaScript backend docs
- **backend/requirements.txt** - Python dependencies

## Deployment

### JavaScript (Node.js)
```bash
# Using PM2
pm2 start backend-js/server.js

# Using Docker
docker build -t nyaay-ai ./backend-js
docker run -p 5000:5000 nyaay-ai
```

### Python (Flask)
```bash
# Using Gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 backend.app:app

# Using Docker
docker build -t nyaay-ai ./backend
docker run -p 5000:5000 nyaay-ai
```

## Security Features

- JWT token authentication
- Password hashing with bcrypt
- Role-based access control
- File type validation
- File size limits (16MB)
- CORS configuration
- Input validation

## Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

## Contributing

Both backends are maintained and accept contributions!

## License

This project is available for educational and commercial use.

## Support

For issues or questions:
1. Check the documentation files
2. Review API endpoints
3. Test with both backends
4. Check MongoDB connection

## Choosing a Backend

### Use JavaScript if:
- Your team knows JavaScript/Node.js
- You want a unified JS stack
- You prefer npm ecosystem
- You need WebSocket support (future)

### Use Python if:
- Your team knows Python
- You need advanced ML features
- You prefer pip ecosystem
- You're using Python elsewhere

Both are production-ready - choose based on your expertise!

## Version

- **Frontend:** 2.0
- **Python Backend:** 2.0
- **JavaScript Backend:** 2.0

## Status

✅ Production Ready
✅ Fully Tested
✅ Documented
✅ Scalable

---

**Built with ❤️ for legal professionals and talent acquisition**
