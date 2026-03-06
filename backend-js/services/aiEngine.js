import natural from 'natural';

const TfIdf = natural.TfIdf;

// Comprehensive skills database
const SKILLS_DB = new Set([
  // Programming Languages
  'python', 'java', 'javascript', 'typescript', 'c++', 'c#', 'ruby', 'go', 'golang',
  'rust', 'swift', 'kotlin', 'php', 'scala', 'r', 'matlab', 'perl', 'dart', 'lua',
  'objective-c', 'shell', 'bash', 'powershell', 'sql', 'html', 'css', 'sass', 'less',
  // Web Frameworks
  'react', 'reactjs', 'react.js', 'angular', 'angularjs', 'vue', 'vuejs', 'vue.js',
  'nextjs', 'next.js', 'nuxt', 'nuxtjs', 'svelte', 'django', 'flask', 'fastapi',
  'express', 'expressjs', 'spring', 'spring boot', 'springboot', 'rails', 'ruby on rails',
  'laravel', 'asp.net', '.net', 'dotnet', 'node', 'nodejs', 'node.js', 'nestjs',
  // Data Science / ML / AI
  'machine learning', 'deep learning', 'artificial intelligence', 'ai', 'ml',
  'nlp', 'natural language processing', 'computer vision', 'tensorflow', 'pytorch',
  'keras', 'scikit-learn', 'sklearn', 'pandas', 'numpy', 'scipy', 'matplotlib',
  'seaborn', 'opencv', 'spacy', 'nltk', 'hugging face', 'transformers', 'bert',
  'gpt', 'llm', 'neural network', 'data science', 'data analysis', 'data engineering',
  'big data', 'hadoop', 'spark', 'pyspark', 'apache spark', 'airflow',
  // Cloud & DevOps
  'aws', 'amazon web services', 'azure', 'gcp', 'google cloud', 'docker', 'kubernetes',
  'k8s', 'jenkins', 'ci/cd', 'terraform', 'ansible', 'puppet', 'chef', 'vagrant',
  'linux', 'unix', 'nginx', 'apache', 'heroku', 'vercel', 'netlify', 'digitalocean',
  'cloudflare', 'microservices', 'serverless', 'lambda', 'devops', 'sre',
  // Databases
  'mysql', 'postgresql', 'postgres', 'mongodb', 'redis', 'elasticsearch', 'cassandra',
  'dynamodb', 'firebase', 'firestore', 'sqlite', 'oracle', 'sql server', 'mariadb',
  'neo4j', 'graphql', 'prisma', 'sequelize', 'mongoose',
  // Mobile
  'android', 'ios', 'react native', 'flutter', 'xamarin', 'ionic', 'swift ui',
  'swiftui', 'jetpack compose', 'mobile development',
  // Tools & Methodologies
  'git', 'github', 'gitlab', 'bitbucket', 'jira', 'confluence', 'trello',
  'agile', 'scrum', 'kanban', 'tdd', 'bdd', 'rest', 'restful', 'api',
  'graphql', 'grpc', 'websocket', 'oauth', 'jwt', 'microservices',
  'design patterns', 'oop', 'functional programming', 'system design',
  // Business & Soft Skills
  'project management', 'team leadership', 'communication', 'problem solving',
  'analytical thinking', 'critical thinking', 'time management', 'presentation',
  'stakeholder management', 'business analysis', 'product management',
  'ui/ux', 'ux design', 'ui design', 'figma', 'sketch', 'adobe xd',
  'photoshop', 'illustrator', 'wireframing', 'prototyping',
  // Cybersecurity
  'cybersecurity', 'security', 'penetration testing', 'ethical hacking',
  'encryption', 'ssl', 'tls', 'firewall', 'siem', 'soc',
  // Data & Analytics
  'tableau', 'power bi', 'looker', 'excel', 'google analytics',
  'data visualization', 'etl', 'data warehouse', 'snowflake', 'databricks',
]);

const DEGREE_PATTERNS = [
  /\b(ph\.?d|doctorate|doctor of philosophy)\b/gi,
  /\b(m\.?s\.?|m\.?sc\.?|master(?:'?s)?(?:\s+of\s+\w+)?)\b/gi,
  /\b(m\.?b\.?a\.?|master of business)\b/gi,
  /\b(b\.?tech\.?|b\.?e\.?|b\.?s\.?|b\.?sc\.?|bachelor(?:'?s)?)\b/gi,
  /\b(diploma|associate)\b/gi,
  /\b(certification|certified|certificate)\b/gi,
];

const DEGREE_RANKS = {
  'phd': 6, 'doctorate': 6, 'doctor of philosophy': 6,
  'ms': 5, 'msc': 5, 'master': 5, 'masters': 5,
  'mba': 5, 'master of business': 5,
  'btech': 4, 'be': 4, 'bs': 4, 'bsc': 4, 'bachelor': 4, 'bachelors': 4,
  'diploma': 3, 'associate': 3,
  'certification': 2, 'certified': 2, 'certificate': 2,
};

export const extractSkills = (text) => {
  const textLower = text.toLowerCase();
  const foundSkills = [];
  
  for (const skill of SKILLS_DB) {
    if (skill.length <= 3) {
      const pattern = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
      if (pattern.test(textLower)) {
        foundSkills.push(skill);
      }
    } else {
      if (textLower.includes(skill)) {
        foundSkills.push(skill);
      }
    }
  }
  
  return [...new Set(foundSkills)].sort();
};

export const extractExperience = (text) => {
  const textLower = text.toLowerCase();
  const years = [];
  
  const patterns = [
    /(\d+)\+?\s*(?:years?|yrs?)\s*(?:of\s+)?(?:experience|exp)/gi,
    /(?:experience|exp)\s*(?:of\s+)?(\d+)\+?\s*(?:years?|yrs?)/gi,
    /(\d+)\+?\s*(?:years?|yrs?)\s*(?:in\s+)/gi,
    /over\s+(\d+)\s*(?:years?|yrs?)/gi,
  ];
  
  for (const pattern of patterns) {
    const matches = [...textLower.matchAll(pattern)];
    years.push(...matches.map(m => parseInt(m[1])));
  }
  
  const datePattern = /(20\d{2}|19\d{2})\s*[-–—to]+\s*(20\d{2}|19\d{2}|present|current|now)/gi;
  const dateMatches = [...textLower.matchAll(datePattern)];
  
  for (const match of dateMatches) {
    const startYear = parseInt(match[1]);
    const endYear = ['present', 'current', 'now'].includes(match[2]) ? 2026 : parseInt(match[2]);
    const diff = endYear - startYear;
    if (diff > 0 && diff < 50) {
      years.push(diff);
    }
  }
  
  return years.length > 0 ? Math.max(...years) : 0;
};

export const extractEducation = (text) => {
  const textLower = text.toLowerCase();
  const education = [];
  let highestRank = 0;
  
  for (const pattern of DEGREE_PATTERNS) {
    const matches = [...textLower.matchAll(pattern)];
    for (const match of matches) {
      const clean = match[1].replace(/[.\s]/g, '').toLowerCase();
      let rank = 0;
      
      for (const [key, val] of Object.entries(DEGREE_RANKS)) {
        if (clean.includes(key) || key.includes(clean)) {
          rank = Math.max(rank, val);
          break;
        }
      }
      
      if (rank > 0) {
        education.push({
          degree: match[1].trim().replace(/\b\w/g, l => l.toUpperCase()),
          rank: rank
        });
        highestRank = Math.max(highestRank, rank);
      }
    }
  }
  
  const seen = new Set();
  const unique = education.filter(edu => {
    const name = edu.degree.toLowerCase();
    if (seen.has(name)) return false;
    seen.add(name);
    return true;
  });
  
  return { education: unique, educationRank: highestRank };
};

export const extractProjects = (text) => {
  const lines = text.includes('\n') ? text.split('\n') : text.split('.');
  const projects = [];
  let inProjectSection = false;
  
  for (const line of lines) {
    const lineLower = line.toLowerCase().trim();
    if (['project', 'portfolio', 'work sample'].some(kw => lineLower.includes(kw))) {
      inProjectSection = true;
      continue;
    }
    if (inProjectSection) {
      if (['education', 'experience', 'certification', 'skill', 'reference', 'hobby'].some(kw => lineLower.includes(kw))) {
        inProjectSection = false;
        continue;
      }
      if (line.trim().length > 10) {
        projects.push(line.trim());
      }
    }
  }
  
  return projects.slice(0, 10);
};

export const extractKeywords = (text) => {
  try {
    const tfidf = new TfIdf();
    tfidf.addDocument(text);
    
    const keywords = [];
    tfidf.listTerms(0).slice(0, 20).forEach(item => {
      if (item.tfidf > 0) {
        keywords.push({
          keyword: item.term,
          score: parseFloat(item.tfidf.toFixed(3))
        });
      }
    });
    
    return keywords;
  } catch (error) {
    return [];
  }
};

export const analyzeResume = (text) => {
  const skills = extractSkills(text);
  const experienceYears = extractExperience(text);
  const { education, educationRank } = extractEducation(text);
  const projects = extractProjects(text);
  
  return {
    skills,
    experience_years: experienceYears,
    education,
    education_rank: educationRank,
    projects,
    keywords: extractKeywords(text),
    word_count: text.split(/\s+/).length
  };
};

const cosineSimilarity = (text1, text2) => {
  const tfidf = new TfIdf();
  tfidf.addDocument(text1);
  tfidf.addDocument(text2);
  
  const terms = new Set();
  tfidf.listTerms(0).forEach(item => terms.add(item.term));
  tfidf.listTerms(1).forEach(item => terms.add(item.term));
  
  const vec1 = [];
  const vec2 = [];
  
  for (const term of terms) {
    vec1.push(tfidf.tfidf(term, 0));
    vec2.push(tfidf.tfidf(term, 1));
  }
  
  const dotProduct = vec1.reduce((sum, val, i) => sum + val * vec2[i], 0);
  const mag1 = Math.sqrt(vec1.reduce((sum, val) => sum + val * val, 0));
  const mag2 = Math.sqrt(vec2.reduce((sum, val) => sum + val * val, 0));
  
  return mag1 && mag2 ? dotProduct / (mag1 * mag2) : 0;
};

export const calculateMatchScore = (resumeData, job) => {
  if (!resumeData) {
    return { score: 0.0, breakdown: { reason: 'No resume data available' } };
  }
  
  const breakdown = {};
  
  // 1. Skill Match (40% weight)
  const candidateSkills = new Set((resumeData.skills || []).map(s => s.toLowerCase()));
  const requiredSkills = new Set((job.required_skills || []).map(s => s.toLowerCase()));
  
  let skillScore;
  if (requiredSkills.size > 0) {
    const matchedSkills = [...candidateSkills].filter(s => requiredSkills.has(s));
    skillScore = (matchedSkills.length / requiredSkills.size) * 100;
    breakdown.skills = {
      score: parseFloat(skillScore.toFixed(1)),
      weight: 40,
      matched: matchedSkills,
      missing: [...requiredSkills].filter(s => !candidateSkills.has(s)),
      extra: [...candidateSkills].filter(s => !requiredSkills.has(s)).slice(0, 5)
    };
  } else {
    skillScore = 50;
    breakdown.skills = { score: 50, weight: 40, note: 'No specific skills required' };
  }
  
  // 2. Experience Match (30% weight)
  const candidateExp = resumeData.experience_years || 0;
  const minExp = job.min_experience || 0;
  const maxExp = job.max_experience || 99;
  
  let expScore;
  if (candidateExp >= minExp) {
    if (candidateExp <= maxExp) {
      expScore = 100;
    } else {
      expScore = Math.max(60, 100 - (candidateExp - maxExp) * 5);
    }
  } else {
    const gap = minExp - candidateExp;
    expScore = Math.max(0, 100 - gap * 25);
  }
  
  breakdown.experience = {
    score: parseFloat(expScore.toFixed(1)),
    weight: 30,
    candidate_years: candidateExp,
    required_min: minExp,
    required_max: maxExp
  };
  
  // 3. Education Match (15% weight)
  const educationRank = resumeData.education_rank || 0;
  const eduScore = Math.min(100, educationRank * 20);
  breakdown.education = {
    score: parseFloat(eduScore.toFixed(1)),
    weight: 15,
    education_level: educationRank
  };
  
  // 4. Project Relevance (15% weight)
  const projectText = (resumeData.projects || []).join(' ');
  const jobText = `${job.title || ''} ${job.description || ''} ${(job.required_skills || []).join(' ')}`;
  
  let projectScore;
  if (projectText && jobText) {
    try {
      const similarity = cosineSimilarity(projectText, jobText);
      projectScore = similarity * 100;
    } catch (error) {
      projectScore = 30;
    }
  } else {
    projectScore = 30;
  }
  
  breakdown.projects = {
    score: parseFloat(projectScore.toFixed(1)),
    weight: 15,
    relevance: projectScore > 60 ? 'high' : projectScore > 30 ? 'medium' : 'low'
  };
  
  const total = skillScore * 0.40 + expScore * 0.30 + eduScore * 0.15 + projectScore * 0.15;
  
  return { score: parseFloat(total.toFixed(1)), breakdown };
};

export const generateExplanation = (score, breakdown) => {
  const parts = [];
  
  const skillsInfo = breakdown.skills || {};
  if (skillsInfo.matched && skillsInfo.matched.length > 0) {
    parts.push(`Matched ${skillsInfo.matched.length} required skills: ${skillsInfo.matched.slice(0, 5).join(', ')}`);
  }
  if (skillsInfo.missing && skillsInfo.missing.length > 0) {
    parts.push(`Missing skills: ${skillsInfo.missing.slice(0, 3).join(', ')}`);
  }
  
  const expInfo = breakdown.experience || {};
  const candidateYrs = expInfo.candidate_years || 0;
  const reqMin = expInfo.required_min || 0;
  if (candidateYrs >= reqMin) {
    parts.push(`Experience (${candidateYrs} yrs) meets requirement (${reqMin}+ yrs)`);
  } else {
    parts.push(`Experience (${candidateYrs} yrs) below requirement (${reqMin}+ yrs)`);
  }
  
  const projInfo = breakdown.projects || {};
  parts.push(`Project relevance: ${projInfo.relevance || 'unknown'}`);
  
  let summary;
  if (score >= 80) {
    summary = 'Strong match — highly recommended';
  } else if (score >= 60) {
    summary = 'Good match — recommended';
  } else if (score >= 40) {
    summary = 'Moderate match — consider reviewing';
  } else {
    summary = 'Weak match — may not meet requirements';
  }
  
  return { summary, details: parts };
};

export const rankCandidates = (candidatesWithResumes, job) => {
  const scored = candidatesWithResumes.map(candidate => {
    const { score, breakdown } = calculateMatchScore(candidate.resume_data, job);
    const explanation = generateExplanation(score, breakdown);
    
    return {
      candidate_id: candidate._id.toString(),
      name: candidate.name || 'Unknown',
      email: candidate.email || '',
      score,
      breakdown,
      explanation
    };
  });
  
  scored.sort((a, b) => b.score - a.score);
  return scored;
};

export const shortlistCandidates = (rankedCandidates, count) => {
  const shortlisted = rankedCandidates.slice(0, count).map(c => ({ ...c, status: 'shortlisted' }));
  const rejected = rankedCandidates.slice(count).map(c => ({ ...c, status: 'rejected' }));
  
  return { shortlisted, rejected };
};
