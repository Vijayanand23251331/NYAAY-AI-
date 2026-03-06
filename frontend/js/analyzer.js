/* ================================================================
   NYAAY AI — analyzer.js
   AI Case Analysis Engine (Simulated LLM Logic)
   ================================================================ */

'use strict';

// ── State ─────────────────────────────────────────────────────────
let currentCaseType = 'civil';
let currentAnalysis = null;
let caseHistory = [];

// ── Case Type Selector ────────────────────────────────────────────
function setCaseType(type) {
    currentCaseType = type;
    document.getElementById('civil-btn').classList.toggle('active', type === 'civil');
    document.getElementById('criminal-btn').classList.toggle('active', type === 'criminal');
}

// ── Character Count Update ────────────────────────────────────────
function updateCharCount(el, counterId, min) {
    const count = el.value.length;
    const counter = document.getElementById(counterId);
    if (!counter) return;
    counter.textContent = count;
    counter.classList.toggle('valid', count >= min);
}

// ── Clear Form ────────────────────────────────────────────────────
function clearForm() {
    document.getElementById('caseDescription').value = '';
    document.getElementById('jurisdiction').value = '';
    document.getElementById('charges').value = '';
    document.getElementById('evidenceSummary').value = '';
    document.getElementById('desc-count').textContent = '0';
    document.getElementById('desc-count').classList.remove('valid');
    document.getElementById('resultsPlaceholder').style.display = 'flex';
    document.getElementById('analyzingState').style.display = 'none';
    document.getElementById('analysisResults').style.display = 'none';
}

// ── Validate Form ─────────────────────────────────────────────────
function validateForm() {
    const desc = document.getElementById('caseDescription').value.trim();
    const juris = document.getElementById('jurisdiction').value;
    const charges = document.getElementById('charges').value.trim();

    if (desc.length < 50) {
        showValidationError('Case description must be at least 50 characters. Please provide more detail.');
        return false;
    }
    if (!juris) {
        showValidationError('Please select a jurisdiction for accurate analysis.');
        return false;
    }
    if (!charges) {
        showValidationError('Please enter the charges or sections alleged in this case.');
        return false;
    }
    return true;
}

function showValidationError(msg) {
    // Brief flash alert
    const el = document.createElement('div');
    el.style.cssText = `
    position:fixed; top:20px; right:20px; z-index:9999;
    background:#e74c3c; color:#fff; padding:14px 20px; border-radius:8px;
    font-size:13px; box-shadow:0 4px 20px rgba(0,0,0,0.4);
    animation: slideIn 0.3s ease;
  `;
    el.textContent = '⚠ ' + msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 4000);
}

// ── Section Mappings by Case Type ────────────────────────────────
const CIVIL_SECTIONS = {
    property: [
        { code: 'CPC Order 7 Rule 1', desc: 'Plaint requirements — facts constituting cause of action' },
        { code: 'Transfer of Property Act § 54', desc: 'Sale of immovable property — definition and requirements' },
        { code: 'Specific Relief Act § 10', desc: 'Specific performance of contracts — court discretion' },
        { code: 'Limitation Act § 3', desc: 'Bar of limitation — suits barred after prescribed period' },
    ],
    contract: [
        { code: 'ICA § 73', desc: 'Compensation for loss or damage caused by breach of contract' },
        { code: 'ICA § 74', desc: 'Compensation for breach of contract where penalty is stipulated' },
        { code: 'ICA § 10', desc: 'What agreements are contracts — essential elements' },
        { code: 'Specific Relief Act § 14', desc: 'Contracts not specifically enforceable' },
    ],
    family: [
        { code: 'HMA § 13', desc: 'Divorce — grounds for dissolution of marriage' },
        { code: 'HMA § 24', desc: 'Maintenance pendente lite and expenses of proceedings' },
        { code: 'HAMA § 6', desc: 'Guardianship of minor — natural guardian of Hindu minor' },
        { code: 'DV Act § 12', desc: 'Application to Magistrate — domestic violence complaint' },
    ],
    consumer: [
        { code: 'Consumer Protection Act § 2(7)', desc: 'Definition of "consumer" under the Act' },
        { code: 'Consumer Protection Act § 35', desc: 'Complaint before District Commission' },
        { code: 'Consumer Protection Act § 2(42)', desc: 'Definition of "unfair trade practice"' },
    ],
    default: [
        { code: 'CPC Order 39 Rule 1-2', desc: 'Temporary injunctions — cases where granted' },
        { code: 'CPC § 9', desc: 'Courts to try all civil suits unless barred' },
        { code: 'Evidence Act § 101', desc: 'Burden of proof in civil proceedings' },
    ]
};

const CRIMINAL_SECTIONS = {
    murder: [
        { code: 'IPC § 302', desc: 'Punishment for Murder — Death or life imprisonment' },
        { code: 'IPC § 300', desc: 'Definition of Murder — culpable homicide amounting to murder' },
        { code: 'IPC § 34', desc: 'Acts done by several persons in furtherance of common intention' },
        { code: 'CrPC § 164', desc: 'Recording of confessions and statements by Magistrate' },
    ],
    theft: [
        { code: 'IPC § 379', desc: 'Punishment for theft — imprisonment up to 3 years' },
        { code: 'IPC § 378', desc: 'Theft — movable property taken dishonestly' },
        { code: 'IPC § 411', desc: 'Dishonestly receiving stolen property' },
        { code: 'BNSS § 175', desc: 'Complaint to Magistrate — cognizance of offence' },
    ],
    fraud: [
        { code: 'IPC § 420', desc: 'Cheating and dishonestly inducing delivery of property' },
        { code: 'IPC § 415', desc: 'Cheating — definition and ingredients' },
        { code: 'IPC § 406', desc: 'Punishment for criminal breach of trust' },
        { code: 'IT Act § 66C', desc: 'Identity theft — punishment for fraudulent digital use' },
    ],
    assault: [
        { code: 'IPC § 354', desc: 'Assault or criminal force to outrage modesty of woman' },
        { code: 'IPC § 323', desc: 'Punishment for voluntarily causing hurt' },
        { code: 'IPC § 325', desc: 'Punishment for voluntarily causing grievous hurt' },
        { code: 'IPC § 307', desc: 'Attempt to commit Murder' },
    ],
    default: [
        { code: 'IPC § 34', desc: 'Common intention — acts done by several persons' },
        { code: 'IPC § 120B', desc: 'Punishment of criminal conspiracy' },
        { code: 'CrPC § 482', desc: 'High Court\'s inherent powers to prevent abuse of process' },
        { code: 'Evidence Act § 3', desc: 'Definition of "evidence" — oral and documentary' },
        { code: 'BNSS § 173', desc: 'Report of Police Officer on completion of investigation (FIR)' },
    ]
};

// ── Smart Section Identifier ──────────────────────────────────────
function identifySections(desc, charges, caseType) {
    const text = (desc + ' ' + charges).toLowerCase();
    if (caseType === 'civil') {
        if (text.includes('propert') || text.includes('land') || text.includes('house')) return CIVIL_SECTIONS.property;
        if (text.includes('contract') || text.includes('agreement') || text.includes('breach')) return CIVIL_SECTIONS.contract;
        if (text.includes('divorce') || text.includes('marriage') || text.includes('custody') || text.includes('matrimoni')) return CIVIL_SECTIONS.family;
        if (text.includes('consumer') || text.includes('product') || text.includes('defect')) return CIVIL_SECTIONS.consumer;
        return CIVIL_SECTIONS.default;
    } else {
        if (text.includes('murder') || text.includes('kill') || text.includes('death') || text.includes('302')) return CRIMINAL_SECTIONS.murder;
        if (text.includes('theft') || text.includes('stolen') || text.includes('rob')) return CRIMINAL_SECTIONS.theft;
        if (text.includes('fraud') || text.includes('cheat') || text.includes('420') || text.includes('scam')) return CRIMINAL_SECTIONS.fraud;
        if (text.includes('assault') || text.includes('beat') || text.includes('hurt') || text.includes('attack')) return CRIMINAL_SECTIONS.assault;
        return CRIMINAL_SECTIONS.default;
    }
}

// ── Strength Score Calculator ─────────────────────────────────────
function calculateScore(desc, evidence, charges, juris) {
    let score = 40; // base

    // Evidence quality
    const evWords = evidence.toLowerCase();
    if (evWords.includes('cctv') || evWords.includes('video')) score += 15;
    if (evWords.includes('witness') || evWords.includes('deponent')) score += 12;
    if (evWords.includes('forensic') || evWords.includes('dna')) score += 18;
    if (evWords.includes('document') || evWords.includes('contract') || evWords.includes('agreement')) score += 10;
    if (evWords.includes('medical') || evWords.includes('hospital')) score += 8;
    if (evWords.includes('bank') || evWords.includes('financial') || evWords.includes('statement')) score += 8;
    if (evidence.length < 20) score -= 15;

    // Description quality
    if (desc.length > 300) score += 8;
    if (desc.length > 600) score += 5;
    if (desc.length < 100) score -= 10;

    // Jurisdiction specificity
    if (juris === 'Supreme Court of India') score += 5;
    if (juris === 'High Court') score += 3;

    // Charges entered
    if (charges.length > 10) score += 5;

    // Clamp to 0-100
    return Math.min(100, Math.max(15, score));
}

// ── Analysis Generator ────────────────────────────────────────────
function generateAnalysis(score, caseType, desc, evidence, charges) {
    const text = (desc + ' ' + evidence).toLowerCase();
    const isCriminal = caseType === 'criminal';

    // Legal Elements
    const legalElements = [
        { icon: '⚖', label: 'Case Type', value: isCriminal ? 'Criminal — Cognizable Offence' : 'Civil — Civil Dispute' },
        { icon: '📍', label: 'Primary Cause of Action', value: extractCause(text, isCriminal) },
        { icon: '👥', label: 'Parties Involved', value: extractParties(text) },
        { icon: '📋', label: 'Evidence Classification', value: classifyEvidence(evidence) },
        { icon: '⏰', label: 'Limitation Concern', value: score > 60 ? 'No immediate limitation issues identified' : 'Verify limitation period compliance' },
    ];

    // Risk level
    const risk = score >= 70 ? 'Low' : score >= 45 ? 'Medium' : 'High';

    // Strengths
    const strengths = generateStrengths(score, text, evidence, isCriminal);
    const weaknesses = generateWeaknesses(score, text, evidence, isCriminal);
    const vulnerabilities = generateVulnerabilities(score, text, isCriminal);
    const procedural = generateProceduralRisks(score, isCriminal);

    // Strategy
    const strategy = generateStrategy(score, text, isCriminal, evidence);

    // Opponent simulation
    const opponent = generateOpponent(score, text, isCriminal);

    // Missing info
    const missing = generateMissing(text, evidence, charges);

    return {
        score, risk,
        outcome: Math.min(95, score + Math.floor(Math.random() * 8) - 4),
        legalElements, strengths, weaknesses, vulnerabilities, procedural,
        strategy, opponent, missing,
        caseType, desc, charges
    };
}

function extractCause(text, isCriminal) {
    if (isCriminal) {
        if (text.includes('murder') || text.includes('kill')) return 'Homicide — Grievous bodily harm resulting in death';
        if (text.includes('theft') || text.includes('stolen')) return 'Theft / Robbery — Dishonest appropriation of property';
        if (text.includes('fraud') || text.includes('cheat')) return 'Criminal fraud — Cheating and misrepresentation';
        if (text.includes('assault')) return 'Assault — Voluntary causing of hurt';
        return 'Criminal offence — requires further categorization';
    } else {
        if (text.includes('propert') || text.includes('land')) return 'Property dispute — Title and possession conflict';
        if (text.includes('contract') || text.includes('breach')) return 'Breach of contract — Failure to perform contractual obligations';
        if (text.includes('divorce') || text.includes('matrimon')) return 'Matrimonial dispute — Dissolution/maintenance proceedings';
        if (text.includes('consumer')) return 'Consumer grievance — Deficiency in service/goods';
        return 'Civil wrong — damages and specific relief sought';
    }
}

function extractParties(text) {
    if (text.includes('company') || text.includes('corporation')) return 'Individual vs. Corporate entity';
    if (text.includes('government') || text.includes('state') || text.includes('police')) return 'Individual vs. State / Government authority';
    if (text.includes('husband') || text.includes('wife') || text.includes('spouse')) return 'Husband vs. Wife (Matrimonial)';
    return 'Parties to be verified from pleadings';
}

function classifyEvidence(evidence) {
    const evText = evidence.toLowerCase();
    const types = [];
    if (evText.includes('cctv') || evText.includes('video') || evText.includes('recording')) types.push('Electronic (Digital)');
    if (evText.includes('witness') || evText.includes('deponent')) types.push('Oral (Testimonial)');
    if (evText.includes('document') || evText.includes('contract') || evText.includes('agreement') || evText.includes('letter')) types.push('Documentary');
    if (evText.includes('forensic') || evText.includes('dna') || evText.includes('lab')) types.push('Scientific/Forensic');
    if (evText.includes('medical') || evText.includes('report')) types.push('Medical Report');
    if (types.length === 0) return 'Not adequately summarized — improve evidence listing';
    return types.join(' | ');
}

function generateStrengths(score, text, evidence, isCriminal) {
    const list = [];
    if (evidence.toLowerCase().includes('cctv') || evidence.toLowerCase().includes('video')) list.push('Strong electronic evidence — CCTV/video recordings are highly persuasive in court');
    if (evidence.toLowerCase().includes('witness')) list.push('Eyewitness testimony available — corroborative oral evidence supports the case');
    if (evidence.toLowerCase().includes('forensic') || evidence.toLowerCase().includes('dna')) list.push('Forensic/scientific evidence is objective and carries high evidentiary weight');
    if (evidence.toLowerCase().includes('document') || evidence.toLowerCase().includes('contract')) list.push('Documentary evidence establishes a clear paper trail');
    if (score >= 70) list.push('Overall case narrative is coherent and legally well-structured');
    if (isCriminal && text.includes('fir')) list.push('FIR filed promptly — strengthens prosecution timeline');
    if (list.length < 2) {
        list.push('Case shows sufficient cause of action to sustain proceedings');
        if (isCriminal) list.push('Statutory elements of the offence appear to be prima facie established');
        else list.push('Prima facie case disclosed warranting relief from the court');
    }
    return list.slice(0, 4);
}

function generateWeaknesses(score, text, evidence, isCriminal) {
    const list = [];
    if (evidence.length < 30) list.push('Evidence summary is insufficient — court requires specific, admissible evidence');
    if (!text.includes('witness') && !evidence.toLowerCase().includes('witness')) list.push('No witness statements cited — testimonial evidence is critical in most cases');
    if (score < 60) list.push('Case narrative lacks specificity in establishing key legal elements');
    if (!text.includes('date') && !text.includes('time')) list.push('Exact timeline of events not established — date/time discrepancies can weaken case');
    if (list.length < 2) {
        list.push('Potential gaps in evidentiary chain that opposing counsel may exploit');
        list.push('Need to address potential procedural defences before trial');
    }
    return list.slice(0, 4);
}

function generateVulnerabilities(score, text, isCriminal) {
    const list = [];
    if (isCriminal) {
        list.push('Burden of proof rests entirely on prosecution — "beyond reasonable doubt" standard applies');
        if (score < 65) list.push('Accused may invoke right against self-incrimination (Art. 20(3))');
        list.push('Any procedural irregularity in arrest or investigation may vitiate the prosecution case');
    } else {
        list.push('Balance of probabilities standard — plaintiff must prove their claim on preponderance of evidence');
        list.push('Defendant may raise affirmative defences or counterclaims');
        if (score < 55) list.push('Weak evidentiary foundation may not survive demurrer or summary disposition');
    }
    return list.slice(0, 3);
}

function generateProceduralRisks(score, isCriminal) {
    const list = isCriminal ? [
        'Ensure compliance with CrPC § 41A — notice before arrest to avoid bail complications',
        'Statements recorded without proper Section 164 Magistrate procedure may be inadmissible',
        'Delay in filing charge sheet beyond statutory period may result in default bail',
    ] : [
        'Verify that the suit is within the period prescribed under the Limitation Act, 1963',
        'Pre-institution mediation under CPC provisions may be mandatory in certain civil disputes',
        'Court fees payment must be verified — deficiency may bar hearing of the plaint',
    ];
    return list.slice(0, 3);
}

function generateStrategy(score, text, isCriminal, evidence) {
    const recommend = score >= 60 ? 'PROCEED TO TRIAL' : 'CONSIDER NEGOTIATED SETTLEMENT';
    return [
        {
            title: '🎯 RECOMMENDED APPROACH',
            body: score >= 65
                ? `Based on case strength of ${score}%, proceeding to trial is strategically advised. The evidentiary foundation supports litigation.`
                : `Case strength of ${score}% suggests exploring settlement or negotiation first. Litigation risk is significant.`
        },
        {
            title: '📋 SETTLEMENT vs. TRIAL',
            body: recommend + ` — ${score >= 60 ? 'Evidence supports a favorable trial outcome. Demand full relief.' : 'Optimize evidence collection before trial. Consider out-of-court resolution to conserve client resources.'}`
        },
        {
            title: '🔍 EVIDENCE IMPROVEMENT',
            body: evidence.length < 50
                ? 'Urgently obtain: (1) Additional eyewitness affidavits; (2) Documentary corroboration; (3) Expert opinion; (4) Electronic records including call detail records, bank statements, or digital communications.'
                : 'Evidence foundation is adequate. Focus on organizing and authenticating existing evidence. Prepare chain of custody documentation.'
        },
        {
            title: '⚔ CROSS-EXAMINATION FOCUS',
            body: isCriminal
                ? 'Cross-examine investigating officer on: (1) FIR delay; (2) Recovery witness credibility; (3) Lapses in FSL procedures; (4) Consistency between statements u/s 161 and 164 CrPC.'
                : 'Cross-examine opposing witnesses on: (1) Personal knowledge of facts; (2) Contradiction with documentary evidence; (3) Interest or bias; (4) Admissions against interest.'
        }
    ];
}

function generateOpponent(score, text, isCriminal) {
    return isCriminal ? [
        {
            arg: '⚔ LIKELY DEFENCE ARGUMENT 1: Alibi / Absence at Scene',
            counter: 'Counter: Establish accused\'s presence through cell tower data, CCTV, witness testimony placing them at the crime scene at the relevant time.'
        },
        {
            arg: '⚔ LIKELY DEFENCE ARGUMENT 2: Lack of Mens Rea (Criminal Intent)',
            counter: 'Counter: Use conduct evidence, prior threats, motive, and circumstantial chain to establish intention beyond reasonable doubt.'
        },
        {
            arg: '⚔ LIKELY DEFENCE ARGUMENT 3: Procedural Violations by Police',
            counter: 'Counter: Ensure investigating officer testifies to proper procedure; obtain certified copies of investigation diary; verify FIR registration timestamp.'
        }
    ] : [
        {
            arg: '⚔ LIKELY OPPOSING ARGUMENT 1: Denial of Core Allegations',
            counter: 'Counter: Rely on documentary evidence, admissions in correspondence, and witness testimony to rebut denial. File affidavit-in-reply with supporting evidence.'
        },
        {
            arg: '⚔ LIKELY OPPOSING ARGUMENT 2: Limitation — Suit is Time-Barred',
            counter: 'Counter: Establish acknowledgment of liability in writing (extends limitation u/s 18 Limitation Act) or argue continuing cause of action.'
        },
        {
            arg: '⚔ LIKELY OPPOSING ARGUMENT 3: Lack of Jurisdiction / Maintainability',
            counter: 'Counter: File detailed reply on jurisdiction establishing territorial and pecuniary jurisdiction of the court based on cause of action arising.'
        }
    ];
}

function generateMissing(text, evidence, charges) {
    const gaps = [];
    if (!evidence.toLowerCase().includes('witness')) gaps.push('Eyewitness statements or deponent affidavits not mentioned — critical for corroboration');
    if (!text.includes('date') && !text.includes('time')) gaps.push('Specific dates and timestamps of key incidents not established in the narrative');
    if (!text.includes('police') && !text.includes('fir') && !text.includes('report')) gaps.push('Police report / FIR number and date not referenced in the case record');
    if (evidence.length < 30) gaps.push('Evidence summary is too brief — detailed inventory of available evidence required');
    if (!charges.includes('§') && !charges.includes('Section') && !charges.includes('IPC') && !charges.includes('Act')) gaps.push('Specific section numbers of applicable Acts not cited — seek legal citation clarity');
    if (gaps.length === 0) gaps.push('No critical information gaps detected — case record appears comprehensive');
    return gaps;
}

// ── Run Analysis ──────────────────────────────────────────────────
async function runAnalysis() {
    if (!validateForm()) return;

    const desc = document.getElementById('caseDescription').value.trim();
    const juris = document.getElementById('jurisdiction').value;
    const charges = document.getElementById('charges').value.trim();
    const evidence = document.getElementById('evidenceSummary').value.trim();

    // Show analyzing state
    document.getElementById('resultsPlaceholder').style.display = 'none';
    document.getElementById('analyzeBtn').disabled = true;
    document.getElementById('analyze-btn-text').textContent = '⏳ Analyzing...';
    showAnalyzingState();

    // Simulate progressive AI analysis
    await simulateProgress();

    // Generate analysis
    const score = calculateScore(desc, evidence, charges, juris);
    const analysis = generateAnalysis(score, currentCaseType, desc, evidence, charges);
    const sections = identifySections(desc, charges, currentCaseType);
    analysis.sections = sections;
    analysis.jurisdiction = juris;

    currentAnalysis = analysis;

    // Save to history
    caseHistory.unshift({
        id: Date.now(),
        caseType: currentCaseType,
        score: score,
        desc: desc.substring(0, 80) + '...',
        timestamp: new Date().toLocaleString('en-IN'),
        analysis
    });

    // Render results
    renderResults(analysis, sections);

    document.getElementById('analyzeBtn').disabled = false;
    document.getElementById('analyze-btn-text').textContent = '🤖 Re-Analyze Case';

    // Update dashboard
    updateDashboard(analysis);
}

// ── Progress Simulation ───────────────────────────────────────────
async function simulateProgress() {
    const steps = ['step1', 'step2', 'step3', 'step4', 'step5'];
    for (let i = 0; i < steps.length; i++) {
        // Mark previous as done
        if (i > 0) document.getElementById(steps[i - 1]).classList.remove('active');
        if (i > 0) document.getElementById(steps[i - 1]).classList.add('done');
        document.getElementById(steps[i]).classList.add('active');
        await sleep(600 + Math.random() * 400);
    }
    await sleep(400);
    // Mark last as done
    document.getElementById(steps[steps.length - 1]).classList.remove('active');
    document.getElementById(steps[steps.length - 1]).classList.add('done');
    await sleep(300);
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function showAnalyzingState() {
    document.getElementById('analyzingState').style.display = 'block';
    document.getElementById('analysisResults').style.display = 'none';
    // Reset progress steps
    document.querySelectorAll('.prog-step').forEach(s => s.className = 'prog-step');
}

// ── Render Results ────────────────────────────────────────────────
function renderResults(analysis, sections) {
    document.getElementById('analyzingState').style.display = 'none';
    document.getElementById('analysisResults').style.display = 'block';

    // Gauge
    animateGauge('gaugeCanvas', analysis.score);
    animateGauge('gaugeCanvas2', analysis.score);

    const gaugeVal = document.getElementById('gaugeValue');
    if (gaugeVal) {
        let v = 0;
        const timer = setInterval(() => {
            v += 2;
            if (v >= analysis.score) { v = analysis.score; clearInterval(timer); }
            gaugeVal.textContent = v + '%';
        }, 30);
    }

    // Risk Badge
    const riskBadge = document.getElementById('riskBadge');
    if (riskBadge) {
        riskBadge.textContent = `🚨 ${analysis.risk.toUpperCase()} RISK`;
        riskBadge.className = 'risk-badge ' + analysis.risk.toLowerCase();
    }

    // Outcome bar
    const outcomeBar = document.getElementById('outcomeBar');
    const outcomePct = document.getElementById('outcomePct');
    if (outcomeBar) {
        setTimeout(() => { outcomeBar.style.width = analysis.outcome + '%'; }, 300);
        if (outcomePct) outcomePct.textContent = analysis.outcome + '%';
    }

    // Legal Elements
    const elementsEl = document.getElementById('legalElements');
    if (elementsEl) {
        elementsEl.innerHTML = analysis.legalElements.map(e => `
      <div class="element-item" style="animation-delay:${analysis.legalElements.indexOf(e) * 0.1}s">
        <span class="element-icon">${e.icon}</span>
        <div><strong>${e.label}:</strong> ${e.value}</div>
      </div>
    `).join('');
    }

    // Strengths
    renderList('strengthsList', analysis.strengths);
    renderList('weaknessesList', analysis.weaknesses);
    renderList('vulnerabilitiesList', analysis.vulnerabilities);
    renderList('risksList', analysis.procedural);

    // Applicable Sections
    const sectionsEl = document.getElementById('applicableSections');
    if (sectionsEl) {
        sectionsEl.innerHTML = sections.map((s, i) => `
      <div class="section-item" style="animation-delay:${i * 0.1}s">
        <div class="section-code">${s.code}</div>
        <div class="section-desc">${s.desc}</div>
      </div>
    `).join('');
    }

    // Strategy
    const stratEl = document.getElementById('strategicRecs');
    if (stratEl) {
        stratEl.innerHTML = analysis.strategy.map(s => `
      <div class="strategy-item">
        <div class="strategy-item-title">${s.title}</div>
        <div class="strategy-item-body">${s.body}</div>
      </div>
    `).join('');
    }

    // Opponent
    const oppEl = document.getElementById('opponentSim');
    if (oppEl) {
        oppEl.innerHTML = analysis.opponent.map(o => `
      <div class="opponent-item">
        <div class="opponent-arg">${o.arg}</div>
        <div class="opponent-counter"><strong>✅ YOUR COUNTER STRATEGY:</strong>${o.counter}</div>
      </div>
    `).join('');
    }

    // Missing Info
    const missingEl = document.getElementById('missingInfo');
    if (missingEl) {
        missingEl.innerHTML = analysis.missing.map(m => `
      <div class="missing-item"><span class="missing-icon">⚠</span>${m}</div>
    `).join('');
    }
}

function renderList(id, items) {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = items.map(item => `<li>${item}</li>`).join('');
}

// ── Gauge Animation ────────────────────────────────────────────────
function animateGauge(canvasId, targetScore) {
    const canv = document.getElementById(canvasId);
    if (!canv) return;
    const c = canv.getContext('2d');
    const w = canv.width;
    const h = canv.height;
    const cx = w / 2;
    const cy = h * 0.85;
    const r = Math.min(w, h * 1.6) * 0.42;
    const startAngle = Math.PI;
    const totalArc = Math.PI;

    let current = 0;
    function getColor(pct) {
        if (pct < 40) return '#e74c3c';
        if (pct < 65) return '#e67e22';
        return '#27ae60';
    }

    function drawGauge(pct) {
        c.clearRect(0, 0, w, h);
        // Track
        c.beginPath();
        c.arc(cx, cy, r, startAngle, startAngle + totalArc);
        c.strokeStyle = 'rgba(255,255,255,0.08)';
        c.lineWidth = 14;
        c.lineCap = 'round';
        c.stroke();

        // Fill
        const fillAngle = startAngle + (totalArc * pct / 100);
        c.beginPath();
        c.arc(cx, cy, r, startAngle, fillAngle);
        c.strokeStyle = getColor(pct);
        c.lineWidth = 14;
        c.lineCap = 'round';
        c.shadowBlur = 12;
        c.shadowColor = getColor(pct);
        c.stroke();
        c.shadowBlur = 0;

        // Labels
        c.fillStyle = 'rgba(240,237,232,0.3)';
        c.font = '9px Inter';
        c.textAlign = 'center';
        c.fillText('0%', cx - r - 8, cy + 14);
        c.fillText('100%', cx + r + 8, cy + 14);
    }

    const timer = setInterval(() => {
        current += 1.5;
        if (current >= targetScore) { current = targetScore; clearInterval(timer); }
        drawGauge(current);
    }, 20);
}

// ── Sidebar Navigation ────────────────────────────────────────────
function showSection(name, el) {
    document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

    const section = document.getElementById('sec-' + name);
    if (section) section.classList.add('active');
    if (el) el.classList.add('active');

    const titles = {
        analyzer: 'Case Analyzer',
        dashboard: 'Dashboard',
        drafts: 'Draft Assistant',
        history: 'Case History'
    };
    const tb = document.getElementById('topbarTitle');
    if (tb) tb.textContent = titles[name] || 'NYAAY AI';

    // If switching to history, render history
    if (name === 'history') renderHistory();
    if (name === 'dashboard' && currentAnalysis) {
        setTimeout(() => {
            animateGauge('gaugeCanvas2', currentAnalysis.score);
            drawRadar(currentAnalysis);
        }, 100);
    }
}

// ── Dashboard Update ──────────────────────────────────────────────
function updateDashboard(analysis) {
    const dashScore = document.getElementById('dashScore');
    if (dashScore) dashScore.textContent = analysis.score + '%';

    const dashSummary = document.getElementById('dashSummary');
    if (dashSummary) {
        dashSummary.textContent = `${analysis.caseType.toUpperCase()} CASE | Strength: ${analysis.score}% | Risk: ${analysis.risk} | Favorable Outcome: ${analysis.outcome}%`;
    }

    renderCaseHistoryWidget();
    drawRadar(analysis);
}

function renderCaseHistoryWidget() {
    const el = document.getElementById('caseHistoryList');
    if (!el) return;
    if (caseHistory.length === 0) {
        el.innerHTML = '<div class="history-empty">No cases analyzed yet.</div>';
        return;
    }
    el.innerHTML = caseHistory.slice(0, 5).map(c => `
    <div class="history-item">
      <span class="history-case-type ${c.caseType}">${c.caseType.toUpperCase()}</span>
      <span style="font-size:13px;color:var(--white-dim);flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin:0 12px">${c.desc}</span>
      <span style="font-size:11px;color:var(--white-dim)">${c.timestamp}</span>
      <span class="history-score">${c.score}%</span>
    </div>
  `).join('');
}

function renderHistory() {
    const el = document.getElementById('historySection');
    if (!el) return;
    if (caseHistory.length === 0) {
        el.innerHTML = '<div class="history-empty-full">No cases analyzed yet. Go to Case Analyzer to begin.</div>';
        return;
    }
    el.innerHTML = caseHistory.map(c => `
    <div class="card">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
        <span class="history-case-type ${c.caseType}" style="padding:4px 12px;border-radius:12px;font-size:12px;font-weight:700">${c.caseType.toUpperCase()}</span>
        <span style="font-size:22px;color:var(--gold);font-weight:700">${c.score}%</span>
        <span style="font-size:11px;color:var(--white-dim)">${c.timestamp}</span>
      </div>
      <p style="font-size:13px;color:var(--white-dim);line-height:1.6">${c.desc}</p>
    </div>
  `).join('');
}

// ── Radar Chart ───────────────────────────────────────────────────
function drawRadar(analysis) {
    const canv = document.getElementById('radarCanvas');
    if (!canv) return;
    const ctx = canv.getContext('2d');
    const w = canv.width, h = canv.height;
    const cx = w / 2, cy = h / 2;
    const r = Math.min(w, h) * 0.38;

    const labels = ['Evidence', 'Narrative', 'Legal Base', 'Procedure', 'Strategy'];
    const scores = [
        Math.min(100, analysis.score + Math.random() * 10 - 5),
        Math.min(100, analysis.score + Math.random() * 15 - 8),
        Math.min(100, analysis.score + Math.random() * 12 - 6),
        Math.min(100, analysis.score - 10 + Math.random() * 10),
        Math.min(100, analysis.score + Math.random() * 10 - 5),
    ].map(v => Math.max(10, Math.round(v)));

    const n = labels.length;
    ctx.clearRect(0, 0, w, h);

    // Draw web
    for (let ring = 1; ring <= 4; ring++) {
        ctx.beginPath();
        for (let i = 0; i < n; i++) {
            const angle = (i / n) * 2 * Math.PI - Math.PI / 2;
            const x = cx + (r * ring / 4) * Math.cos(angle);
            const y = cy + (r * ring / 4) * Math.sin(angle);
            i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = 'rgba(201,168,76,0.12)';
        ctx.lineWidth = 1;
        ctx.stroke();
    }

    // Axes
    for (let i = 0; i < n; i++) {
        const angle = (i / n) * 2 * Math.PI - Math.PI / 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + r * Math.cos(angle), cy + r * Math.sin(angle));
        ctx.strokeStyle = 'rgba(201,168,76,0.15)';
        ctx.stroke();
    }

    // Data polygon
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
        const angle = (i / n) * 2 * Math.PI - Math.PI / 2;
        const val = scores[i] / 100;
        const x = cx + r * val * Math.cos(angle);
        const y = cy + r * val * Math.sin(angle);
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(201,168,76,0.18)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(201,168,76,0.8)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Points
    for (let i = 0; i < n; i++) {
        const angle = (i / n) * 2 * Math.PI - Math.PI / 2;
        const val = scores[i] / 100;
        const x = cx + r * val * Math.cos(angle);
        const y = cy + r * val * Math.sin(angle);
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#c9a84c';
        ctx.fill();
    }

    // Labels
    ctx.fillStyle = 'rgba(240,237,232,0.7)';
    ctx.font = '10px Inter';
    ctx.textAlign = 'center';
    for (let i = 0; i < n; i++) {
        const angle = (i / n) * 2 * Math.PI - Math.PI / 2;
        const x = cx + (r + 20) * Math.cos(angle);
        const y = cy + (r + 20) * Math.sin(angle);
        ctx.fillText(labels[i], x, y + 4);
    }
}

// ── Sidebar Toggle ─────────────────────────────────────────────────
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const main = document.getElementById('mainContent');
    sidebar.classList.toggle('collapsed');
    main.classList.toggle('expanded');
}

// ── Logout ─────────────────────────────────────────────────────────
function logout() {
    sessionStorage.removeItem('nyaay_lawyer');
    window.location.href = 'login.html';
}

// ── Clock ──────────────────────────────────────────────────────────
function updateClock() {
    const el = document.getElementById('currentTime');
    if (!el) return;
    el.textContent = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

// ── Init Dashboard ─────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    // Auth check
    const session = sessionStorage.getItem('nyaay_lawyer');
    if (!session && window.location.pathname.includes('dashboard')) {
        // Allow demo mode — don't force redirect for demo
    }

    if (session) {
        const data = JSON.parse(session);
        const nameEl = document.getElementById('lawyerName');
        if (nameEl) nameEl.textContent = data.name;
    }

    updateClock();
    setInterval(updateClock, 1000);

    // Set default nav item
    const firstNav = document.querySelector('.nav-item.active');
    if (firstNav) firstNav.setAttribute('onclick', "showSection('analyzer',this)");
});
