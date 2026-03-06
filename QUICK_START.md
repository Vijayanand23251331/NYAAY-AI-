# Quick Start Guide

Get your NYAAY AI / CourtMate application running in 5 minutes!

## Prerequisites

Choose one backend:

### For JavaScript Backend
- Node.js 18+ ([Download](https://nodejs.org/))
- npm (comes with Node.js)

### For Python Backend
- Python 3.8+ ([Download](https://www.python.org/))
- pip (comes with Python)

### Optional
- MongoDB ([Download](https://www.mongodb.com/try/download/community))
  - Not required - app has in-memory fallback

## Installation

### Method 1: Using Launcher (Easiest)

**Windows:**
```bash
# Double-click or run:
start-backend.bat
```

**Linux/Mac:**
```bash
chmod +x start-backend.sh
./start-backend.sh
```

Choose option 1 (JavaScript) or 2 (Python) and you're done!

### Method 2: Manual Installation

#### JavaScript Backend

```bash
# 1. Navigate to JavaScript backend
cd backend-js

# 2. Install dependencies
npm install

# 3. Create environment file
cp .env.example .env

# 4. Start server
npm start
```

#### Python Backend

```bash
# 1. Navigate to Python backend
cd backend

# 2. Create virtual environment (optional but recommended)
python -m venv venv

# 3. Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# 4. Install dependencies
pip install -r requirements.txt

# 5. Start server
python app.py
```

## Access the Application

Open your browser and go to:
```
http://localhost:5000
```

You should see the NYAAY AI homepage!

## First Steps

### 1. Register an Account

**As Candidate:**
- Click "Get Started" or "Login"
- Choose "Register as Candidate"
- Fill in your details
- Upload your resume (PDF)

**As Company:**
- Click "Get Started" or "Login"
- Choose "Register as Company"
- Fill in company details
- Start posting jobs

### 2. Test Features

**Candidate Flow:**
1. Upload resume → AI analyzes skills
2. Browse jobs → Filter by skills/location
3. Apply to jobs → Get AI match score
4. View applications → Track status

**Company Flow:**
1. Post a job → Add requirements
2. View applicants → See AI scores
3. AI shortlist → Auto-select top candidates
4. Download resumes → Get ZIP file

### 3. Try CourtMate

- Click "CourtMate" in navigation
- Ask legal questions
- Search similar cases
- Analyze case details

## Configuration (Optional)

Edit `.env` file in your backend directory:

```env
# Security
SECRET_KEY=your-secret-key-here
JWT_SECRET=your-jwt-secret-here
JWT_EXPIRY_HOURS=24

# Database (optional - uses in-memory if not available)
MONGO_URI=mongodb://localhost:27017/
MONGO_DB_NAME=talent_lens

# Server
PORT=5000
CORS_ORIGINS=*

# OTP
OTP_EXPIRY_MINUTES=5
```

## Troubleshooting

### Port Already in Use
```bash
# Change PORT in .env file
PORT=3000
```

### MongoDB Connection Failed
Don't worry! The app automatically uses in-memory storage.

To use MongoDB:
1. Install MongoDB
2. Start MongoDB service
3. Update MONGO_URI in .env

### Dependencies Installation Failed

**JavaScript:**
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

**Python:**
```bash
# Upgrade pip and reinstall
pip install --upgrade pip
pip install -r requirements.txt
```

### File Upload Not Working
Check that `uploads/` directory exists and has write permissions:
```bash
mkdir uploads
chmod 755 uploads  # Linux/Mac
```

## Testing the API

### Using curl

**Health Check:**
```bash
curl http://localhost:5000/api/health
```

**Register Candidate:**
```bash
curl -X POST http://localhost:5000/api/auth/register/candidate \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "phone": "1234567890"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Using Browser Console

```javascript
// Register
fetch('http://localhost:5000/api/auth/register/candidate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: 'John Doe',
    email: 'john@example.com',
    password: 'password123',
    phone: '1234567890'
  })
}).then(r => r.json()).then(console.log);

// Login
fetch('http://localhost:5000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'john@example.com',
    password: 'password123'
  })
}).then(r => r.json()).then(console.log);
```

## Development Mode

### JavaScript (with auto-reload)
```bash
cd backend-js
npm run dev
```

### Python (with debug mode)
```bash
cd backend
python app.py
# Debug mode is enabled by default
```

## Production Deployment

### JavaScript
```bash
# Using PM2
npm install -g pm2
pm2 start backend-js/server.js --name nyaay-ai

# View logs
pm2 logs nyaay-ai

# Stop
pm2 stop nyaay-ai
```

### Python
```bash
# Using Gunicorn
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 backend.app:app

# Or using uWSGI
pip install uwsgi
uwsgi --http :5000 --wsgi-file backend/app.py --callable app
```

## Next Steps

1. **Read Documentation**
   - `README.md` - Project overview
   - `MIGRATION_GUIDE.md` - Detailed guide
   - `BACKEND_COMPARISON.md` - Compare backends

2. **Explore Features**
   - Upload different resumes
   - Post various jobs
   - Test AI matching
   - Try CourtMate chatbot

3. **Customize**
   - Modify frontend (HTML/CSS/JS)
   - Add new API endpoints
   - Enhance AI algorithm
   - Add more legal cases

4. **Deploy**
   - Choose hosting platform
   - Set up MongoDB
   - Configure environment
   - Deploy backend + frontend

## Common Commands

### JavaScript Backend
```bash
npm install          # Install dependencies
npm start           # Start server
npm run dev         # Start with auto-reload
```

### Python Backend
```bash
pip install -r requirements.txt    # Install dependencies
python app.py                      # Start server
```

### Both
```bash
# Check if server is running
curl http://localhost:5000/api/health

# View logs
# JavaScript: Check terminal
# Python: Check terminal
```

## Support

- Check `README.md` for detailed info
- Review API endpoints in documentation
- Test with sample data
- Check browser console for errors

## Success Checklist

- [ ] Backend installed and running
- [ ] Can access http://localhost:5000
- [ ] Can register a new account
- [ ] Can login successfully
- [ ] Can upload resume (candidate)
- [ ] Can post job (company)
- [ ] Can apply to jobs (candidate)
- [ ] Can view applicants (company)
- [ ] CourtMate chatbot works
- [ ] Similar cases search works

If all checked, you're ready to go! 🎉

## Quick Reference

| Task | JavaScript | Python |
|------|-----------|--------|
| Install | `npm install` | `pip install -r requirements.txt` |
| Start | `npm start` | `python app.py` |
| Dev Mode | `npm run dev` | `python app.py` |
| Port | 5000 | 5000 |
| Config | `.env` | `.env` |

## Getting Help

1. Check error messages in terminal
2. Review documentation files
3. Test API endpoints with curl
4. Check browser console
5. Verify MongoDB connection (optional)

---

**You're all set! Start building with NYAAY AI! 🚀**
