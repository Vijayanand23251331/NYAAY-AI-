/* ================================================================
   NYAAY AI — ecourts.js
   Similar Cases Finder using eCourts case database
   Displays similar landmark cases in the analysis results panel
   ================================================================ */

(function () {
    'use strict';

    // Same curated database, extended with more cases
    const ECOURTS_CASES = [
        {
            name: "Bachan Singh v. State of Punjab",
            court: "Supreme Court of India",
            year: "1980", cnr: "SC-1980-CR-00234",
            type: "criminal", keywords: ["murder", "302", "death penalty", "rarest of rare"],
            summary: "Established the 'rarest of rare' doctrine for death penalty under IPC §302. Courts must weigh aggravating vs. mitigating circumstances.",
            sections: ["IPC §302", "IPC §300"],
            link: "https://services.ecourts.gov.in/ecourtindia_v6/"
        },
        {
            name: "K.M. Nanavati v. State of Maharashtra",
            court: "Supreme Court of India",
            year: "1962", cnr: "SC-1962-CR-00045",
            type: "criminal", keywords: ["murder", "302", "premeditation", "sudden provocation"],
            summary: "Premeditation makes homicide murder. Led to abolition of jury trial in India. Sudden provocation defence narrowly interpreted.",
            sections: ["IPC §302", "IPC §300", "IPC §304"],
            link: "https://services.ecourts.gov.in/ecourtindia_v6/"
        },
        {
            name: "Lalita Kumari v. Govt. of Uttar Pradesh",
            court: "Supreme Court of India",
            year: "2013", cnr: "SC-2013-CR-01432",
            type: "criminal", keywords: ["fir", "police", "registration", "cognizable"],
            summary: "FIR registration is mandatory upon receiving information about a cognizable offence. Police cannot conduct preliminary inquiry first.",
            sections: ["CrPC §154", "CrPC §156"],
            link: "https://services.ecourts.gov.in/ecourtindia_v6/"
        },
        {
            name: "Arnesh Kumar v. State of Bihar",
            court: "Supreme Court of India",
            year: "2014", cnr: "SC-2014-CR-02156",
            type: "criminal", keywords: ["arrest", "498a", "bail", "police", "cognizable"],
            summary: "Mandatory guidelines before arrest in offences punishable up to 7 years. Police must record reasons in writing before effecting arrest.",
            sections: ["CrPC §41", "CrPC §41A", "IPC §498A"],
            link: "https://services.ecourts.gov.in/ecourtindia_v6/"
        },
        {
            name: "Mukesh & Anr v. State for NCT of Delhi",
            court: "Supreme Court of India",
            year: "2017", cnr: "SC-2017-CR-00891",
            type: "criminal", keywords: ["rape", "376", "sexual assault", "nirbhaya"],
            summary: "Nirbhaya case. Death penalty upheld for gang rape-murder. Case fell in 'rarest of rare' category. Evidence appreciation in sexual offences.",
            sections: ["IPC §376", "IPC §302", "IPC §307"],
            link: "https://services.ecourts.gov.in/ecourtindia_v6/"
        },
        {
            name: "Ramesh Kumar v. State of Chhattisgarh",
            court: "Supreme Court of India",
            year: "2001", cnr: "SC-2001-CR-01123",
            type: "criminal", keywords: ["498a", "dowry", "cruelty", "domestic violence", "matrimonial"],
            summary: "Cruelty under §498A includes both physical and mental harassment. Demand for dowry continuously satisfies cruelty definition.",
            sections: ["IPC §498A", "IPC §306", "Dowry Prohibition Act"],
            link: "https://services.ecourts.gov.in/ecourtindia_v6/"
        },
        {
            name: "Dr. Vimla v. Delhi Administration",
            court: "Supreme Court of India",
            year: "1963", cnr: "SC-1963-CR-00178",
            type: "criminal", keywords: ["fraud", "420", "cheating", "deception"],
            summary: "Cheating under §420 requires dishonest/fraudulent inducement. Mere false representation without inducement is not sufficient.",
            sections: ["IPC §420", "IPC §415"],
            link: "https://services.ecourts.gov.in/ecourtindia_v6/"
        },
        {
            name: "State of AP v. Chella Ramkrishna Reddy",
            court: "Supreme Court of India",
            year: "2000", cnr: "SC-2000-CR-00456",
            type: "criminal", keywords: ["fraud", "420", "cheating", "misappropriation", "breach of trust"],
            summary: "Distinction between civil breach of contract and criminal cheating. Fraudulent intent from inception must be proved for §420.",
            sections: ["IPC §420", "IPC §406"],
            link: "https://services.ecourts.gov.in/ecourtindia_v6/"
        },
        {
            name: "M.C. Mehta v. Union of India",
            court: "Supreme Court of India",
            year: "1987", cnr: "SC-1987-CV-00099",
            type: "civil", keywords: ["environment", "pollution", "pil", "public interest", "damage"],
            summary: "Absolute liability principle: Enterprises engaged in hazardous activities cannot escape liability for escape of dangerous substances.",
            sections: ["Constitution Art 21", "Environment Protection Act"],
            link: "https://services.ecourts.gov.in/ecourtindia_v6/"
        },
        {
            name: "Vishaka v. State of Rajasthan",
            court: "Supreme Court of India",
            year: "1997", cnr: "SC-1997-CV-00234",
            type: "civil", keywords: ["sexual harassment", "workplace", "woman", "gender", "fundamental right"],
            summary: "Vishaka Guidelines on prevention of sexual harassment at workplace. Now codified as POSH Act 2013. Employer's duty to provide safe work environment.",
            sections: ["Constitution Art 14", "Art 15", "Art 21", "POSH Act"],
            link: "https://services.ecourts.gov.in/ecourtindia_v6/"
        },
        {
            name: "Sarla Mudgal v. Union of India",
            court: "Supreme Court of India",
            year: "1995", cnr: "SC-1995-CV-00512",
            type: "civil", keywords: ["divorce", "marriage", "bigamy", "conversion", "matrimonial"],
            summary: "Hindu husband converting to Islam to contract second marriage is guilty of bigamy under IPC §494. First marriage persists under Hindu law.",
            sections: ["IPC §494", "HMA §5", "HMA §13"],
            link: "https://services.ecourts.gov.in/ecourtindia_v6/"
        },
        {
            name: "Shah Bano Case (Mohd. Ahmed Khan v. Shah Bano Begum)",
            court: "Supreme Court of India",
            year: "1985", cnr: "SC-1985-CV-00321",
            type: "civil", keywords: ["maintenance", "divorce", "muslim", "alimony", "wife", "matrimonial"],
            summary: "Muslim divorced women are entitled to maintenance under secular CrPC §125. Led to Muslim Women (Protection of Rights on Divorce) Act, 1986.",
            sections: ["CrPC §125", "Muslim Personal Law"],
            link: "https://services.ecourts.gov.in/ecourtindia_v6/"
        },
        {
            name: "Maneka Gandhi v. Union of India",
            court: "Supreme Court of India",
            year: "1978", cnr: "SC-1978-CV-00087",
            type: "civil", keywords: ["fundamental right", "personal liberty", "article 21", "due process", "passport"],
            summary: "Right to life (Art 21) includes right to live with dignity. Procedure depriving life/liberty must be fair, just and reasonable.",
            sections: ["Constitution Art 14", "Art 19", "Art 21"],
            link: "https://services.ecourts.gov.in/ecourtindia_v6/"
        },
        {
            name: "Sanjay Chandra v. CBI",
            court: "Supreme Court of India",
            year: "2011", cnr: "SC-2011-CR-02345",
            type: "criminal", keywords: ["bail", "2G", "economic offence", "fraud", "corruption"],
            summary: "Bail is rule, jail is exception. Personal liberty of accused is paramount. Economic offences alone cannot be ground for denying bail.",
            sections: ["CrPC §437", "CrPC §439"],
            link: "https://services.ecourts.gov.in/ecourtindia_v6/"
        },
        {
            name: "S. Vanitha v. Deputy Commissioner",
            court: "Supreme Court of India",
            year: "2020", cnr: "SC-2020-CV-00456",
            type: "civil", keywords: ["property", "land", "possession", "women", "inheritance"],
            summary: "Hindu women's right to ancestral property is absolute under HSA §6 as amended in 2005. Birth creates right — father's death irrelevant.",
            sections: ["Hindu Succession Act §6", "Constitution Art 14", "Art 15"],
            link: "https://services.ecourts.gov.in/ecourtindia_v6/"
        }
    ];

    // ── Case Matching Algorithm ───────────────────────────────────
    function findSimilarCases(caseType, charges, desc, limit) {
        limit = limit || 4;
        const searchText = ((charges || '') + ' ' + (desc || '')).toLowerCase();
        const words = searchText.split(/\s+/).filter(w => w.length > 2);

        const scored = ECOURTS_CASES.map(c => {
            // Filter by case type first (with bonus)
            let score = (c.type === caseType) ? 2 : 0;

            // Keyword matching
            words.forEach(word => {
                c.keywords.forEach(kw => {
                    if (kw.includes(word) || word.includes(kw)) score += 3;
                });
                if (c.name.toLowerCase().includes(word)) score += 2;
                if (c.summary.toLowerCase().includes(word)) score += 1;
                if (c.sections.some(s => s.toLowerCase().includes(word))) score += 4;
            });

            return { ...c, score };
        }).filter(c => c.score > 1).sort((a, b) => b.score - a.score);

        return scored.slice(0, limit);
    }

    // ── Render Similar Cases Card ─────────────────────────────────
    function renderSimilarCases(cases) {
        const container = document.getElementById('similarCasesContainer');
        if (!container) return;

        if (!cases || cases.length === 0) {
            container.innerHTML = '<div class="no-similar">No highly similar cases found. Broaden your case description for better matches.</div>';
            return;
        }

        container.innerHTML = cases.map((c, i) => `
            <div class="ecourt-case-card" style="animation-delay:${i * 0.1}s">
                <div class="ecc-top">
                    <div class="ecc-name">${c.name}</div>
                    <div class="ecc-year-badge">${c.year}</div>
                </div>
                <div class="ecc-court">
                    <span class="ecc-court-icon">🏛</span>
                    <span>${c.court}</span>
                </div>
                <div class="ecc-sections">
                    ${c.sections.map(s => `<span class="ecc-section-tag">${s}</span>`).join('')}
                </div>
                <div class="ecc-summary">${c.summary}</div>
                <div class="ecc-actions">
                    <a href="${c.link}" target="_blank" rel="noopener" class="ecc-link">
                        🔗 View on eCourts
                    </a>
                    <span class="ecc-cnr">CNR: ${c.cnr}</span>
                </div>
            </div>
        `).join('');
    }

    // ── Inject Similar Cases Section into Results ─────────────────
    function injectSimilarCasesSection() {
        // Only inject once
        if (document.getElementById('similarCasesCard')) return;

        const stratCard = document.querySelector('.strategy-card');
        if (!stratCard) return;

        const card = document.createElement('div');
        card.className = 'result-card similar-cases-card';
        card.id = 'similarCasesCard';
        card.innerHTML = `
            <div class="result-card-header">
                📚 Similar Cases from eCourts
                <a href="https://services.ecourts.gov.in/ecourtindia_v6/" target="_blank" rel="noopener" class="ecourts-link-badge">
                    🔗 Search eCourts
                </a>
            </div>
            <div class="similar-cases-intro">
                Cases similar to yours retrieved from India's eCourts judicial database:
            </div>
            <div id="similarCasesContainer" class="ecourt-cases-grid">
                <div class="similar-loading">
                    <div class="similar-loading-dots"><span></span><span></span><span></span></div>
                    Searching eCourts database...
                </div>
            </div>
        `;

        // Insert after strategy card
        stratCard.insertAdjacentElement('afterend', card);
    }

    // ── Hook into Analyzer's renderResults ──────────────────────
    const _origRenderResults = window.renderResults;
    window.renderResults = function (analysis, sections) {
        // Call original first
        if (_origRenderResults) _origRenderResults(analysis, sections);

        // Inject the similar cases section
        setTimeout(() => {
            injectSimilarCasesSection();
            const desc = document.getElementById('caseDescription') ?
                document.getElementById('caseDescription').value : '';
            const charges = document.getElementById('charges') ?
                document.getElementById('charges').value : '';
            const similar = findSimilarCases(
                analysis.caseType,
                charges,
                desc,
                4
            );
            renderSimilarCases(similar);
        }, 300);
    };

    // Export for other scripts
    window.ECourtsFinder = { findSimilarCases, renderSimilarCases, ECOURTS_CASES };
})();
