"""AI Engine — NLP-powered resume analysis, skill extraction, and candidate ranking."""
import re
from collections import Counter
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# ── Comprehensive skills database ──
SKILLS_DB = {
    # Programming Languages
    'python', 'java', 'javascript', 'typescript', 'c++', 'c#', 'ruby', 'go', 'golang',
    'rust', 'swift', 'kotlin', 'php', 'scala', 'r', 'matlab', 'perl', 'dart', 'lua',
    'objective-c', 'shell', 'bash', 'powershell', 'sql', 'html', 'css', 'sass', 'less',
    # Web Frameworks
    'react', 'reactjs', 'react.js', 'angular', 'angularjs', 'vue', 'vuejs', 'vue.js',
    'nextjs', 'next.js', 'nuxt', 'nuxtjs', 'svelte', 'django', 'flask', 'fastapi',
    'express', 'expressjs', 'spring', 'spring boot', 'springboot', 'rails', 'ruby on rails',
    'laravel', 'asp.net', '.net', 'dotnet', 'node', 'nodejs', 'node.js', 'nestjs',
    # Data Science / ML / AI
    'machine learning', 'deep learning', 'artificial intelligence', 'ai', 'ml',
    'nlp', 'natural language processing', 'computer vision', 'tensorflow', 'pytorch',
    'keras', 'scikit-learn', 'sklearn', 'pandas', 'numpy', 'scipy', 'matplotlib',
    'seaborn', 'opencv', 'spacy', 'nltk', 'hugging face', 'transformers', 'bert',
    'gpt', 'llm', 'neural network', 'data science', 'data analysis', 'data engineering',
    'big data', 'hadoop', 'spark', 'pyspark', 'apache spark', 'airflow',
    # Cloud & DevOps
    'aws', 'amazon web services', 'azure', 'gcp', 'google cloud', 'docker', 'kubernetes',
    'k8s', 'jenkins', 'ci/cd', 'terraform', 'ansible', 'puppet', 'chef', 'vagrant',
    'linux', 'unix', 'nginx', 'apache', 'heroku', 'vercel', 'netlify', 'digitalocean',
    'cloudflare', 'microservices', 'serverless', 'lambda', 'devops', 'sre',
    # Databases
    'mysql', 'postgresql', 'postgres', 'mongodb', 'redis', 'elasticsearch', 'cassandra',
    'dynamodb', 'firebase', 'firestore', 'sqlite', 'oracle', 'sql server', 'mariadb',
    'neo4j', 'graphql', 'prisma', 'sequelize', 'mongoose',
    # Mobile
    'android', 'ios', 'react native', 'flutter', 'xamarin', 'ionic', 'swift ui',
    'swiftui', 'jetpack compose', 'mobile development',
    # Tools & Methodologies
    'git', 'github', 'gitlab', 'bitbucket', 'jira', 'confluence', 'trello',
    'agile', 'scrum', 'kanban', 'tdd', 'bdd', 'rest', 'restful', 'api',
    'graphql', 'grpc', 'websocket', 'oauth', 'jwt', 'microservices',
    'design patterns', 'oop', 'functional programming', 'system design',
    # Business & Soft Skills
    'project management', 'team leadership', 'communication', 'problem solving',
    'analytical thinking', 'critical thinking', 'time management', 'presentation',
    'stakeholder management', 'business analysis', 'product management',
    'ui/ux', 'ux design', 'ui design', 'figma', 'sketch', 'adobe xd',
    'photoshop', 'illustrator', 'wireframing', 'prototyping',
    # Cybersecurity
    'cybersecurity', 'security', 'penetration testing', 'ethical hacking',
    'encryption', 'ssl', 'tls', 'firewall', 'siem', 'soc',
    # Data & Analytics
    'tableau', 'power bi', 'looker', 'excel', 'google analytics',
    'data visualization', 'etl', 'data warehouse', 'snowflake', 'databricks',
}

# ── Education patterns ──
DEGREE_PATTERNS = [
    r'\b(ph\.?d|doctorate|doctor of philosophy)\b',
    r'\b(m\.?s\.?|m\.?sc\.?|master(?:\'?s)?(?:\s+of\s+\w+)?)\b',
    r'\b(m\.?b\.?a\.?|master of business)\b',
    r'\b(b\.?tech\.?|b\.?e\.?|b\.?s\.?|b\.?sc\.?|bachelor(?:\'?s)?)\b',
    r'\b(diploma|associate)\b',
    r'\b(certification|certified|certificate)\b',
]

DEGREE_RANKS = {
    'phd': 6, 'doctorate': 6, 'doctor of philosophy': 6,
    'ms': 5, 'msc': 5, 'master': 5, 'masters': 5,
    'mba': 5, 'master of business': 5,
    'btech': 4, 'be': 4, 'bs': 4, 'bsc': 4, 'bachelor': 4, 'bachelors': 4,
    'diploma': 3, 'associate': 3,
    'certification': 2, 'certified': 2, 'certificate': 2,
}


def extract_skills(text):
    """Extract skills from resume text using pattern matching."""
    text_lower = text.lower()
    found_skills = []
    for skill in SKILLS_DB:
        # Use word boundary matching for short skills
        if len(skill) <= 3:
            pattern = r'\b' + re.escape(skill) + r'\b'
            if re.search(pattern, text_lower):
                found_skills.append(skill)
        else:
            if skill in text_lower:
                found_skills.append(skill)
    # Deduplicate and normalize
    normalized = list(set(found_skills))
    return sorted(normalized)


def extract_experience(text):
    """Extract years of experience from resume text."""
    text_lower = text.lower()
    years = []

    # Pattern: "X years of experience" / "X+ years"
    patterns = [
        r'(\d+)\+?\s*(?:years?|yrs?)\s*(?:of\s+)?(?:experience|exp)',
        r'(?:experience|exp)\s*(?:of\s+)?(\d+)\+?\s*(?:years?|yrs?)',
        r'(\d+)\+?\s*(?:years?|yrs?)\s*(?:in\s+)',
        r'over\s+(\d+)\s*(?:years?|yrs?)',
    ]
    for pattern in patterns:
        matches = re.findall(pattern, text_lower)
        years.extend([int(m) for m in matches])

    # Also try to compute from date ranges: "2018 - 2023" or "2018 - Present"
    date_patterns = re.findall(
        r'(20\d{2}|19\d{2})\s*[-–—to]+\s*(20\d{2}|19\d{2}|present|current|now)',
        text_lower
    )
    for start, end in date_patterns:
        start_year = int(start)
        if end in ('present', 'current', 'now'):
            end_year = 2026
        else:
            end_year = int(end)
        diff = end_year - start_year
        if 0 < diff < 50:
            years.append(diff)

    if years:
        return max(years)  # Return the highest found
    return 0


def extract_education(text):
    """Extract education details from resume text."""
    text_lower = text.lower()
    education = []
    highest_rank = 0

    for pattern in DEGREE_PATTERNS:
        matches = re.findall(pattern, text_lower)
        for match in matches:
            clean = re.sub(r'[.\s]', '', match.lower())
            rank = 0
            for key, val in DEGREE_RANKS.items():
                if key in clean or clean in key:
                    rank = max(rank, val)
                    break
            if rank > 0:
                education.append({
                    'degree': match.strip().title(),
                    'rank': rank
                })
                highest_rank = max(highest_rank, rank)

    # Deduplicate by degree name
    seen = set()
    unique = []
    for edu in education:
        name = edu['degree'].lower()
        if name not in seen:
            seen.add(name)
            unique.append(edu)

    return unique, highest_rank


def extract_projects(text):
    """Extract project descriptions from resume text."""
    lines = text.split('\n') if '\n' in text else text.split('.')
    projects = []
    in_project_section = False

    for line in lines:
        line_lower = line.lower().strip()
        if any(kw in line_lower for kw in ['project', 'portfolio', 'work sample']):
            in_project_section = True
            continue
        if in_project_section:
            if any(kw in line_lower for kw in ['education', 'experience', 'certification', 'skill', 'reference', 'hobby']):
                in_project_section = False
                continue
            if len(line.strip()) > 10:
                projects.append(line.strip())

    return projects[:10]  # Cap at 10 projects


def analyze_resume(text):
    """Full resume analysis — extracts all structured data."""
    skills = extract_skills(text)
    experience = extract_experience(text)
    education, education_rank = extract_education(text)
    projects = extract_projects(text)

    return {
        'skills': skills,
        'experience_years': experience,
        'education': education,
        'education_rank': education_rank,
        'projects': projects,
        'keywords': extract_keywords(text),
        'word_count': len(text.split()),
    }


def extract_keywords(text):
    """Extract top keywords using TF-IDF."""
    try:
        vectorizer = TfidfVectorizer(max_features=20, stop_words='english', min_df=1)
        tfidf = vectorizer.fit_transform([text])
        feature_names = vectorizer.get_feature_names_out()
        scores = tfidf.toarray()[0]
        keyword_scores = sorted(zip(feature_names, scores), key=lambda x: x[1], reverse=True)
        return [{'keyword': kw, 'score': round(float(sc), 3)} for kw, sc in keyword_scores if sc > 0]
    except Exception:
        return []


# ── Candidate-Job Matching ──

def calculate_match_score(resume_data, job):
    """
    Calculate a match score between a candidate's resume and a job posting.
    Returns a score (0-100) and detailed breakdown.
    """
    if not resume_data:
        return 0.0, {'reason': 'No resume data available'}

    breakdown = {}

    # 1. Skill Match (40% weight)
    candidate_skills = set(s.lower() for s in resume_data.get('skills', []))
    required_skills = set(s.lower() for s in job.get('required_skills', []))

    if required_skills:
        matched_skills = candidate_skills & required_skills
        skill_score = (len(matched_skills) / len(required_skills)) * 100
        breakdown['skills'] = {
            'score': round(skill_score, 1),
            'weight': 40,
            'matched': list(matched_skills),
            'missing': list(required_skills - candidate_skills),
            'extra': list(candidate_skills - required_skills)[:5]
        }
    else:
        skill_score = 50  # Neutral if no skills specified
        breakdown['skills'] = {'score': 50, 'weight': 40, 'note': 'No specific skills required'}

    # 2. Experience Match (30% weight)
    candidate_exp = resume_data.get('experience_years', 0)
    min_exp = job.get('min_experience', 0)
    max_exp = job.get('max_experience', 99)

    if candidate_exp >= min_exp:
        if candidate_exp <= max_exp:
            exp_score = 100
        else:
            # Slightly over-qualified is okay
            exp_score = max(60, 100 - (candidate_exp - max_exp) * 5)
    else:
        gap = min_exp - candidate_exp
        exp_score = max(0, 100 - gap * 25)

    breakdown['experience'] = {
        'score': round(exp_score, 1),
        'weight': 30,
        'candidate_years': candidate_exp,
        'required_min': min_exp,
        'required_max': max_exp
    }

    # 3. Education Match (15% weight)
    education_rank = resume_data.get('education_rank', 0)
    # Higher education generally scores better
    edu_score = min(100, education_rank * 20)
    breakdown['education'] = {
        'score': round(edu_score, 1),
        'weight': 15,
        'education_level': education_rank
    }

    # 4. Project Relevance (15% weight) — TF-IDF cosine similarity
    project_text = ' '.join(resume_data.get('projects', []))
    job_text = f"{job.get('title', '')} {job.get('description', '')} {' '.join(job.get('required_skills', []))}"

    if project_text and job_text:
        try:
            vectorizer = TfidfVectorizer(stop_words='english')
            tfidf_matrix = vectorizer.fit_transform([project_text, job_text])
            similarity = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0]
            project_score = similarity * 100
        except Exception:
            project_score = 30
    else:
        project_score = 30  # Default if no project data

    breakdown['projects'] = {
        'score': round(project_score, 1),
        'weight': 15,
        'relevance': 'high' if project_score > 60 else 'medium' if project_score > 30 else 'low'
    }

    # Weighted total score
    total = (
        skill_score * 0.40 +
        exp_score * 0.30 +
        edu_score * 0.15 +
        project_score * 0.15
    )

    return round(total, 1), breakdown


def rank_candidates(candidates_with_resumes, job):
    """
    Rank all candidates for a job and return sorted list.
    Each candidate dict should have 'resume_data' and '_id'.
    """
    scored = []
    for candidate in candidates_with_resumes:
        score, breakdown = calculate_match_score(candidate.get('resume_data'), job)

        # Generate explanation
        explanation = generate_explanation(score, breakdown)

        scored.append({
            'candidate_id': str(candidate['_id']),
            'name': candidate.get('name', 'Unknown'),
            'email': candidate.get('email', ''),
            'score': score,
            'breakdown': breakdown,
            'explanation': explanation
        })

    # Sort by score descending
    scored.sort(key=lambda x: x['score'], reverse=True)
    return scored


def shortlist_candidates(ranked_candidates, count):
    """Shortlist top N candidates from ranked list."""
    shortlisted = ranked_candidates[:count]
    rejected = ranked_candidates[count:]

    for c in shortlisted:
        c['status'] = 'shortlisted'
    for c in rejected:
        c['status'] = 'rejected'

    return shortlisted, rejected


def generate_explanation(score, breakdown):
    """Generate a human-readable explanation of why a candidate scored as they did."""
    parts = []

    skills_info = breakdown.get('skills', {})
    if skills_info.get('matched'):
        parts.append(f"Matched {len(skills_info['matched'])} required skills: {', '.join(skills_info['matched'][:5])}")
    if skills_info.get('missing'):
        parts.append(f"Missing skills: {', '.join(skills_info['missing'][:3])}")

    exp_info = breakdown.get('experience', {})
    candidate_yrs = exp_info.get('candidate_years', 0)
    req_min = exp_info.get('required_min', 0)
    if candidate_yrs >= req_min:
        parts.append(f"Experience ({candidate_yrs} yrs) meets requirement ({req_min}+ yrs)")
    else:
        parts.append(f"Experience ({candidate_yrs} yrs) below requirement ({req_min}+ yrs)")

    proj_info = breakdown.get('projects', {})
    parts.append(f"Project relevance: {proj_info.get('relevance', 'unknown')}")

    if score >= 80:
        summary = "Strong match — highly recommended"
    elif score >= 60:
        summary = "Good match — recommended"
    elif score >= 40:
        summary = "Moderate match — consider reviewing"
    else:
        summary = "Weak match — may not meet requirements"

    return {
        'summary': summary,
        'details': parts
    }
