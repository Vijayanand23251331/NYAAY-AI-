"""NYAAY AI / CourtMate — Flask Application Entry Point."""
import os
import sys
import json
from flask import Flask, send_from_directory, jsonify, request
from flask_cors import CORS
from config import Config


def create_app():
    """Application factory."""
    app = Flask(__name__,
                static_folder=os.path.join(os.path.dirname(__file__), '..', 'frontend'),
                static_url_path='')
    
    # Load config
    app.config.from_object(Config)
    app.config['MAX_CONTENT_LENGTH'] = Config.MAX_CONTENT_LENGTH
    app.config['UPLOAD_FOLDER'] = Config.UPLOAD_FOLDER
    
    # Ensure upload directory exists
    os.makedirs(Config.UPLOAD_FOLDER, exist_ok=True)
    
    # CORS
    CORS(app, resources={r"/api/*": {"origins": Config.CORS_ORIGINS}})
    
    # Database connection
    try:
        client = MongoClient(Config.MONGO_URI, serverSelectionTimeoutMS=5000)
        client.admin.command('ping')
        db = client[Config.MONGO_DB_NAME]
        app.config['db'] = db
        print(f"[DB] Connected to MongoDB: {Config.MONGO_DB_NAME}")
    except Exception as e:
        print(f"[DB] MongoDB connection failed: {e}")
        print("[DB] Running with in-memory fallback for demo purposes")
        # Fallback: use a simple dict-based mock for demo
        from unittest.mock import MagicMock
        
        class MemoryCollection:
            """In-memory collection for demo when MongoDB is unavailable."""
            def __init__(self):
                self._docs = []
            
            def insert_one(self, doc):
                self._docs.append(doc)
                class Result:
                    inserted_id = doc.get('_id')
                return Result()
            
            def find_one(self, query):
                for doc in self._docs:
                    match = True
                    for k, v in query.items():
                        if doc.get(k) != v:
                            match = False
                            break
                    if match:
                        return doc.copy()
                return None
            
            def find(self, query=None):
                if query is None:
                    query = {}
                results = []
                for doc in self._docs:
                    match = True
                    for k, v in query.items():
                        if isinstance(v, dict):
                            # Handle MongoDB operators
                            for op, val in v.items():
                                if op == '$in':
                                    if doc.get(k) not in val and not (isinstance(doc.get(k), list) and any(i in val for i in doc.get(k, []))):
                                        match = False
                                elif op == '$regex':
                                    import re
                                    flags = re.IGNORECASE if v.get('$options') == 'i' else 0
                                    if not re.search(val, str(doc.get(k, '')), flags):
                                        match = False
                                elif op == '$lte':
                                    if not (doc.get(k, 0) <= val):
                                        match = False
                                elif op == '$gte':
                                    if not (doc.get(k, 0) >= val):
                                        match = False
                        else:
                            if doc.get(k) != v:
                                match = False
                    if match:
                        results.append(doc.copy())
                return MemoryCursor(results)
            
            def update_one(self, query, update):
                doc = self.find_one(query)
                if doc:
                    idx = next(i for i, d in enumerate(self._docs) if d.get('_id') == doc.get('_id'))
                    if '$set' in update:
                        for k, v in update['$set'].items():
                            self._docs[idx][k] = v
                    if '$inc' in update:
                        for k, v in update['$inc'].items():
                            self._docs[idx][k] = self._docs[idx].get(k, 0) + v
            
            def count_documents(self, query=None):
                return len(list(self.find(query or {})))
        
        class MemoryCursor:
            """Cursor-like object for in-memory results."""
            def __init__(self, docs):
                self._docs = docs
            
            def sort(self, key, direction=-1):
                self._docs.sort(key=lambda x: x.get(key, ''), reverse=(direction == -1))
                return self
            
            def limit(self, n):
                self._docs = self._docs[:n]
                return self
            
            def __iter__(self):
                return iter(self._docs)
            
            def __list__(self):
                return self._docs
        
        class MemoryDB:
            """In-memory database for demo."""
            def __init__(self):
                self._collections = {}
            
            def __getattr__(self, name):
                if name.startswith('_'):
                    return super().__getattribute__(name)
                if name not in self._collections:
                    self._collections[name] = MemoryCollection()
                return self._collections[name]
        
        app.config['db'] = MemoryDB()
    
    # ── Register blueprints (safely, skip if routes not found) ──
    try:
        from routes.auth import auth_bp
        app.register_blueprint(auth_bp)
    except Exception: pass
    try:
        from routes.candidate import candidate_bp
        app.register_blueprint(candidate_bp)
    except Exception: pass
    try:
        from routes.company import company_bp
        app.register_blueprint(company_bp)
    except Exception: pass
    try:
        from routes.jobs import jobs_bp
        app.register_blueprint(jobs_bp)
    except Exception: pass

    # ── CourtMate API Endpoints ──

    @app.route('/api/health', methods=['GET'])
    def health_check():
        return jsonify({'status': 'ok', 'service': 'NYAAY AI / CourtMate', 'version': '2.0'})

    @app.route('/api/courtmate', methods=['POST'])
    def courtmate_chat():
        """CourtMate chatbot endpoint."""
        data = request.get_json(silent=True) or {}
        user_message = data.get('message', '').strip()
        if not user_message:
            return jsonify({'error': 'Message is required'}), 400

        # Note: Full AI logic is implemented client-side in courtmate.js
        # This endpoint is available for future server-side LLM integration
        response = {
            'bot': 'CourtMate',
            'reply': f'Processing your query about: {user_message[:100]}. For full legal analysis, please use the Case Analyzer.',
            'timestamp': __import__('datetime').datetime.utcnow().isoformat(),
            'status': 'success'
        }
        return jsonify(response)

    @app.route('/api/similar-cases', methods=['POST'])
    def similar_cases():
        """Find similar cases from eCourts database."""
        data = request.get_json(silent=True) or {}
        case_type = data.get('caseType', 'civil')
        charges = data.get('charges', '')
        description = data.get('description', '')

        # Curated landmark Indian cases (mirrors ecourts.js database)
        CASES = [
            {'name': 'Bachan Singh v. State of Punjab', 'court': 'Supreme Court of India', 'year': '1980',
             'type': 'criminal', 'keywords': ['murder', '302', 'death penalty'],
             'summary': "Established 'rarest of rare' doctrine for death penalty under IPC §302.",
             'link': 'https://services.ecourts.gov.in/ecourtindia_v6/'},
            {'name': 'K.M. Nanavati v. State of Maharashtra', 'court': 'Supreme Court of India', 'year': '1962',
             'type': 'criminal', 'keywords': ['murder', '302', 'premeditation'],
             'summary': 'Premeditation makes homicide murder. Led to abolition of jury trial in India.',
             'link': 'https://services.ecourts.gov.in/ecourtindia_v6/'},
            {'name': 'Vishaka v. State of Rajasthan', 'court': 'Supreme Court of India', 'year': '1997',
             'type': 'civil', 'keywords': ['sexual harassment', 'workplace', 'woman'],
             'summary': 'Vishaka Guidelines on prevention of sexual harassment at workplace.',
             'link': 'https://services.ecourts.gov.in/ecourtindia_v6/'},
            {'name': 'Lalita Kumari v. Govt. of Uttar Pradesh', 'court': 'Supreme Court of India', 'year': '2013',
             'type': 'criminal', 'keywords': ['fir', 'police', 'registration', 'cognizable'],
             'summary': 'FIR registration is mandatory upon receiving information about a cognizable offence.',
             'link': 'https://services.ecourts.gov.in/ecourtindia_v6/'},
        ]

        search_text = (charges + ' ' + description).lower()
        words = [w for w in search_text.split() if len(w) > 2]

        def score_case(c):
            s = 2 if c['type'] == case_type else 0
            for w in words:
                for kw in c['keywords']:
                    if kw in w or w in kw:
                        s += 3
            return s

        scored = sorted([c for c in CASES], key=score_case, reverse=True)
        filtered = [c for c in scored if score_case(c) > 0][:4]

        return jsonify({'cases': filtered, 'total': len(filtered), 'status': 'success'})

    # ── Serve Frontend ──
    
    @app.route('/')
    def serve_index():
        return send_from_directory(app.static_folder, 'index.html')
    
    @app.route('/<path:path>')
    def serve_static(path):
        file_path = os.path.join(app.static_folder, path)
        if os.path.isfile(file_path):
            return send_from_directory(app.static_folder, path)
        return send_from_directory(app.static_folder, 'index.html')
    
    # ── Error Handlers ──
    
    @app.errorhandler(404)
    def not_found(e):
        return jsonify({'error': 'Resource not found'}), 404
    
    @app.errorhandler(413)
    def too_large(e):
        return jsonify({'error': 'File too large. Maximum size is 16MB.'}), 413
    
    @app.errorhandler(500)
    def server_error(e):
        return jsonify({'error': 'Internal server error'}), 500
    
    return app


if __name__ == '__main__':
    app = create_app()
    print("\n" + "="*60)
    print("  NYAAY AI / CourtMate — Legal Intelligence Platform")
    print("  Running at http://localhost:5000")
    print("  API: /api/courtmate | /api/similar-cases | /api/health")
    print("="*60 + "\n")
    app.run(debug=True, host='0.0.0.0', port=5000)
