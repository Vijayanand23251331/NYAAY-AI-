import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { config } from './config/config.js';
import { connectDB } from './db/connection.js';
import authRoutes from './routes/auth.js';
import candidateRoutes from './routes/candidate.js';
import companyRoutes from './routes/company.js';
import jobsRoutes from './routes/jobs.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({ origin: config.CORS_ORIGINS }));

// Ensure upload directory exists
if (!fs.existsSync(config.UPLOAD_FOLDER)) {
  fs.mkdirSync(config.UPLOAD_FOLDER, { recursive: true });
}

// Static files - serve frontend
const frontendPath = path.join(__dirname, '..', 'frontend');
app.use(express.static(frontendPath));

// Initialize database
const db = await connectDB();
app.locals.db = db;

// Register routes
app.use(authRoutes);
app.use(candidateRoutes);
app.use(companyRoutes);
app.use(jobsRoutes);

// CourtMate API Endpoints
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'NYAAY AI / CourtMate', version: '2.0' });
});

app.post('/api/courtmate', (req, res) => {
  const data = req.body || {};
  const userMessage = (data.message || '').trim();
  
  if (!userMessage) {
    return res.status(400).json({ error: 'Message is required' });
  }
  
  const response = {
    bot: 'CourtMate',
    reply: `Processing your query about: ${userMessage.substring(0, 100)}. For full legal analysis, please use the Case Analyzer.`,
    timestamp: new Date().toISOString(),
    status: 'success'
  };
  
  res.json(response);
});

app.post('/api/similar-cases', (req, res) => {
  const data = req.body || {};
  const caseType = data.caseType || 'civil';
  const charges = data.charges || '';
  const description = data.description || '';
  
  const CASES = [
    {
      name: 'Bachan Singh v. State of Punjab',
      court: 'Supreme Court of India',
      year: '1980',
      type: 'criminal',
      keywords: ['murder', '302', 'death penalty'],
      summary: "Established 'rarest of rare' doctrine for death penalty under IPC §302.",
      link: 'https://services.ecourts.gov.in/ecourtindia_v6/'
    },
    {
      name: 'K.M. Nanavati v. State of Maharashtra',
      court: 'Supreme Court of India',
      year: '1962',
      type: 'criminal',
      keywords: ['murder', '302', 'premeditation'],
      summary: 'Premeditation makes homicide murder. Led to abolition of jury trial in India.',
      link: 'https://services.ecourts.gov.in/ecourtindia_v6/'
    },
    {
      name: 'Vishaka v. State of Rajasthan',
      court: 'Supreme Court of India',
      year: '1997',
      type: 'civil',
      keywords: ['sexual harassment', 'workplace', 'woman'],
      summary: 'Vishaka Guidelines on prevention of sexual harassment at workplace.',
      link: 'https://services.ecourts.gov.in/ecourtindia_v6/'
    },
    {
      name: 'Lalita Kumari v. Govt. of Uttar Pradesh',
      court: 'Supreme Court of India',
      year: '2013',
      type: 'criminal',
      keywords: ['fir', 'police', 'registration', 'cognizable'],
      summary: 'FIR registration is mandatory upon receiving information about a cognizable offence.',
      link: 'https://services.ecourts.gov.in/ecourtindia_v6/'
    }
  ];
  
  const searchText = (charges + ' ' + description).toLowerCase();
  const words = searchText.split(/\s+/).filter(w => w.length > 2);
  
  const scoreCase = (c) => {
    let s = c.type === caseType ? 2 : 0;
    for (const w of words) {
      for (const kw of c.keywords) {
        if (kw.includes(w) || w.includes(kw)) {
          s += 3;
        }
      }
    }
    return s;
  };
  
  const scored = CASES.map(c => ({ ...c, score: scoreCase(c) }))
    .sort((a, b) => b.score - a.score)
    .filter(c => c.score > 0)
    .slice(0, 4);
  
  res.json({ cases: scored, total: scored.length, status: 'success' });
});

// Serve frontend for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

// Error handlers
app.use((err, req, res, next) => {
  if (err.message === 'Only PDF files are allowed') {
    return res.status(400).json({ error: err.message });
  }
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: 'File too large. Maximum size is 16MB.' });
  }
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(config.PORT, () => {
  console.log('\n' + '='.repeat(60));
  console.log('  NYAAY AI / CourtMate — Legal Intelligence Platform');
  console.log(`  Running at http://localhost:${config.PORT}`);
  console.log('  API: /api/courtmate | /api/similar-cases | /api/health');
  console.log('='.repeat(60) + '\n');
});
