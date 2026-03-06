/* ================================================================
   NYAAY AI / CourtMate — courtmate.js  (v2 — OpenAI Powered)
   Real AI Legal Chatbot using OpenAI GPT-4o
   ================================================================ */

(function () {
    'use strict';

    let chatOpen = false;
    let chatHistory = []; // Full conversation history sent to OpenAI
    let isTyping = false;

    // ── System Prompt for CourtMate ──────────────────────────────
    const SYSTEM_PROMPT = `You are CourtMate, an expert AI legal assistant built into the NYAAY AI platform for Indian lawyers. You have deep knowledge of:

1. **Indian Penal Code (IPC)** — All sections, punishments, ingredients, landmark cases
2. **Criminal Procedure Code (CrPC)** — Bail, FIR, arrest, chargesheet, trials
3. **Civil Procedure Code (CPC)** — Suits, appeals, execution, jurisdiction
4. **Indian Evidence Act** — Admissibility, witness, confession, presumptions
5. **Constitutional Law** — Fundamental Rights (Articles 14, 19, 21, 32, 226), DPSPs
6. **Family Law** — Hindu Marriage Act, Muslim Personal Law, Guardianship, Maintenance
7. **Property Law** — Transfer of Property Act, Hindu Succession Act, Land Acquisition
8. **Consumer Law** — Consumer Protection Act 2019, RERA
9. **Corporate Law** — Companies Act 2013, Insolvency and Bankruptcy Code
10. **eCourts India** — Case search at https://services.ecourts.gov.in/ecourtindia_v6/

**Landmark Cases You Know:**
- Bachan Singh v. State of Punjab (1980) — Rarest of rare doctrine
- K.M. Nanavati v. State of Maharashtra (1962) — Premeditation in murder
- Vishaka v. State of Rajasthan (1997) — Workplace sexual harassment
- Maneka Gandhi v. Union of India (1978) — Right to life interpretation
- Shah Bano Case (1985) — Muslim women maintenance
- Arnesh Kumar v. State of Bihar (2014) — Arrest guidelines
- Lalita Kumari v. Govt. of UP (2013) — Mandatory FIR registration
- K.S. Puttaswamy v. Union of India (2017) — Right to Privacy
- Mukesh v. State for NCT of Delhi (2017) — Nirbhaya case
- And hundreds more

**Your Personality:**
- Professional but approachable, like a senior Indian lawyer
- Use markdown formatting: **bold** for key terms, bullet points, headers
- Always cite relevant IPC/CrPC/Constitution sections and landmark cases
- Provide practical advice (steps to take, documents needed, timelines)
- Mention eCourts when relevant for case status lookup
- Respond in the language the user writes in (Hindi, Tamil, Telugu, etc.)
- When asked about similar cases, provide 3-5 relevant precedent cases

**Important Disclaimer:** Always remind users that your advice is for informational purposes and they should consult a qualified advocate for specific legal matters.`;

    // ── OpenAI API Call ───────────────────────────────────────────
    async function callOpenAI(messages) {
        const config = window.NYAAY_CONFIG || {};
        const apiKey = config.OPENAI_API_KEY || '';

        if (!apiKey || apiKey === 'sk-YOUR_OPENAI_API_KEY_HERE' || apiKey.trim() === '') {
            return getFallbackResponse(messages[messages.length - 1]?.content || '');
        }

        try {
            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                    model: config.OPENAI_MODEL || 'gpt-4o-mini',
                    messages: messages,
                    max_tokens: config.MAX_TOKENS || 800,
                    temperature: config.TEMPERATURE || 0.7,
                    stream: false
                })
            });

            if (!response.ok) {
                const err = await response.json().catch(() => ({}));
                if (response.status === 401) return '❌ **Invalid API Key.** Please update your OpenAI API key in `js/config.js`.\n\nGet your key at [platform.openai.com/api-keys](https://platform.openai.com/api-keys)';
                if (response.status === 429) return '⚠ **Rate limit reached.** Please wait a moment and try again.';
                if (response.status === 402) return '💳 **OpenAI billing issue.** Please check your account at [platform.openai.com](https://platform.openai.com)';
                return `❌ API Error ${response.status}: ${err?.error?.message || 'Unknown error'}`;
            }

            const data = await response.json();
            return data.choices?.[0]?.message?.content || 'No response received.';

        } catch (err) {
            if (err.name === 'TypeError' && err.message.includes('fetch')) {
                return '🌐 **Network Error.** Check your internet connection and try again.';
            }
            return getFallbackResponse(messages[messages.length - 1]?.content || '');
        }
    }

    // ── Fallback responses when no API key is set ─────────────────
    function getFallbackResponse(userMsg) {
        const msg = userMsg.toLowerCase();

        // IPC 302 / Murder
        if (msg.includes('302') || msg.includes('murder') || msg.includes('homicide')) {
            return `**IPC Section 302 — Murder**

📌 **Punishment:** Death or Life Imprisonment + Fine

**Ingredients to Prove:**
1. Death of a human being
2. Caused by the act of the accused
3. Done with intention to cause death (**Mens Rea**)

**Key Landmark Cases:**
• *K.M. Nanavati v. State of Maharashtra* (1962) — Premeditation essential
• *Bachan Singh v. State of Punjab* (1980) — Rarest of rare doctrine for death penalty
• *Machhi Singh v. State of Punjab* (1983) — Guidelines for capital punishment

🔗 Search case status: [eCourts India](https://services.ecourts.gov.in)

> ⚠ **Tip:** Add your OpenAI API key in \`js/config.js\` for unlimited AI-powered responses!`;
        }

        if (msg.includes('bail')) {
            return `**Bail in India — Complete Guide**

📌 **Types of Bail (CrPC):**
1. **Regular Bail** (§437/439) — After arrest for bailable/non-bailable offences
2. **Anticipatory Bail** (§438) — Before arrest, granted by Sessions/High Court
3. **Default/Statutory Bail** (§167(2)) — If chargesheet not filed within 60/90 days

📌 **Key Principle (SC in Sanjay Chandra, 2011):**
> *"Bail is the Rule, Jail is the Exception"*

📌 **Grounds for Bail:**
• Nature and gravity of accusation
• Antecedents of the applicant
• Possibility of fleeing justice
• Safety of the community

> ⚠ Add your OpenAI API key in \`js/config.js\` for full AI-powered legal advice!`;
        }

        if (msg.includes('fir') || msg.includes('first information')) {
            return `**FIR — First Information Report (CrPC §154)**

📌 **Key Rules (SC — Lalita Kumari v. Govt. of UP, 2013):**
- Registration of FIR is **MANDATORY** for cognizable offences
- Police **cannot** conduct preliminary inquiry before registering
- **Zero FIR** — Can be filed at any police station regardless of jurisdiction

📌 **After FIR:**
- Investigation begins immediately
- Chargesheet within **60 days** (or **90 days** for offences punishable with death/life)
- Failing this → **Default Bail** under §167(2)

🔗 Track FIR status: [eCourts India](https://services.ecourts.gov.in)

> ⚠ Add your OpenAI API key in \`js/config.js\` for ChatGPT-level legal responses!`;
        }

        if (msg.includes('hello') || msg.includes('hi') || msg.includes('namaste')) {
            return `**Namaste! I'm CourtMate** ⚖

Your AI legal assistant for Indian law. I can help with:

• 📋 **IPC/CrPC Sections** — Legal provisions & punishments
• 📚 **Landmark Cases** — Supreme Court & High Court precedents  
• 🔍 **eCourts Search** — Find case status at [eCourts India](https://services.ecourts.gov.in)
• ⚖ **Legal Procedures** — FIR, Bail, Appeals, Motions
• 👨‍⚖️ **Case Analysis** — Discuss your analyzed case

**To unlock full AI responses** powered by GPT-4o:
1. Get your API key from [OpenAI Platform](https://platform.openai.com/api-keys)
2. Open \`frontend/js/config.js\`
3. Replace \`sk-YOUR_OPENAI_API_KEY_HERE\` with your actual key

What legal question can I help you with?`;
        }

        return `⚖ **CourtMate AI — Setup Required**

To get unlimited, ChatGPT-level legal responses, please add your OpenAI API key:

**Steps:**
1. Go to [platform.openai.com/api-keys](https://platform.openai.com/api-keys)
2. Create a new API key
3. Open **\`frontend/js/config.js\`** in your editor
4. Replace \`sk-YOUR_OPENAI_API_KEY_HERE\` with your key
5. Refresh the page

Meanwhile, ask me about: **IPC sections, bail, FIR, landmark cases, eCourts search, family law, property law**, or any other Indian legal topic and I'll give you my best answer!`;
    }

    // ── Markdown Renderer ─────────────────────────────────────────
    function renderMarkdown(text) {
        return text
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.+?)\*/g, '<em>$1</em>')
            .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
            .replace(/^#{3}\s+(.+)$/gm, '<h4>$1</h4>')
            .replace(/^#{2}\s+(.+)$/gm, '<h3>$1</h3>')
            .replace(/^#{1}\s+(.+)$/gm, '<h2>$1</h2>')
            .replace(/^>\s*(.+)$/gm, '<blockquote>$1</blockquote>')
            .replace(/^•\s+(.+)$/gm, '<li>$1</li>')
            .replace(/^[-•]\s+(.+)$/gm, '<li>$1</li>')
            .replace(/(<li>.*<\/li>\n?)+/g, '<ul>$&</ul>')
            .replace(/\n{2,}/g, '</p><p>')
            .replace(/\n/g, '<br>');
    }

    // ── Chat UI Builder ───────────────────────────────────────────
    function buildChatUI() {
        if (document.getElementById('courtmatePanel')) return;

        const container = document.createElement('div');
        container.id = 'courtmateRoot';
        container.innerHTML = `
        <!-- CourtMate FAB -->
        <button class="courtmate-fab" id="courtmateFab" title="Chat with CourtMate AI">
            <span class="fab-orb"><span class="fab-icon">⚖</span></span>
            <span class="fab-label">CourtMate</span>
        </button>

        <!-- Chat Panel -->
        <div class="courtmate-panel" id="courtmatePanel">
            <div class="cm-header">
                <div class="cm-header-left">
                    <div class="cm-bot-avatar">
                        <div class="cm-avatar-orb"></div>
                        <span class="cm-avatar-icon">⚖</span>
                    </div>
                    <div>
                        <div class="cm-bot-name">CourtMate AI</div>
                        <div class="cm-bot-status">
                            <span class="cm-status-dot"></span>
                            <span id="cmStatusText">GPT-4o Legal Assistant</span>
                        </div>
                    </div>
                </div>
                <div class="cm-header-actions">
                    <button class="cm-btn-icon" id="cmApiBtn" onclick="window.showApiSetup()" title="Setup API Key">🔑</button>
                    <button class="cm-btn-icon" onclick="window.clearChatHistory()" title="Clear Chat">🗑</button>
                    <button class="cm-btn-icon cm-close" onclick="window.toggleCourtMate()" title="Close">✕</button>
                </div>
            </div>

            <!-- API Key Setup Banner (hidden by default) -->
            <div class="cm-api-banner" id="cmApiBanner" style="display:none;">
                <div class="cm-api-banner-text">
                    🔑 <strong>Add OpenAI API Key</strong> for full AI responses
                </div>
                <div class="cm-api-input-row">
                    <input type="password" id="cmApiKeyInput" placeholder="sk-..." class="cm-api-key-input">
                    <button onclick="window.saveApiKey()" class="cm-api-save-btn">Save</button>
                </div>
                <div style="font-size:10px;opacity:0.6;margin-top:4px;">Get key: <a href="https://platform.openai.com/api-keys" target="_blank">platform.openai.com</a></div>
            </div>

            <div class="cm-messages" id="cmMessages"></div>

            <div class="cm-input-area">
                <div class="cm-quick-btns" id="cmQuickBtns">
                    <button onclick="window.sendQuick('What are similar cases for my analyzed case?')">📚 Similar Cases</button>
                    <button onclick="window.sendQuick('How do I search for case status on eCourts India?')">🔍 eCourts Search</button>
                    <button onclick="window.sendQuick('Explain all important IPC sections with punishments')">📋 IPC Sections</button>
                    <button onclick="window.sendQuick('How to get bail in India? Explain all types.')">⚖ Bail Guide</button>
                    <button onclick="window.sendQuick('How to file an FIR?')">📝 File FIR</button>
                    <button onclick="window.sendQuick('What are fundamental rights under the Indian Constitution?')">🏛 Constitution</button>
                </div>
                <div class="cm-input-row">
                    <textarea class="cm-input" id="cmInput"
                        placeholder="Ask CourtMate anything about Indian law, cases, sections..."
                        rows="1" onkeydown="window.handleCmKeydown(event)" oninput="window.autoResizeCm(this)"></textarea>
                    <button class="cm-send-btn" id="cmSendBtn" onclick="window.sendChatMessage()">➤</button>
                </div>
                <div class="cm-footer-note">⚖ CourtMate — NYAAY AI | Not a substitute for professional legal counsel</div>
            </div>
        </div>

        <!-- Overlay -->
        <div class="cm-overlay" id="cmOverlay" onclick="window.toggleCourtMate()"></div>
        `;
        document.body.appendChild(container);

        // FAB click
        document.getElementById('courtmateFab').addEventListener('click', window.toggleCourtMate);

        setTimeout(() => {
            addWelcomeMessage();
            checkApiKeyStatus();
        }, 300);
    }

    function checkApiKeyStatus() {
        const config = window.NYAAY_CONFIG || {};
        const apiKey = config.OPENAI_API_KEY || '';
        const hasKey = apiKey && apiKey !== 'sk-YOUR_OPENAI_API_KEY_HERE' && apiKey.startsWith('sk-');
        const statusEl = document.getElementById('cmStatusText');
        if (statusEl) {
            statusEl.textContent = hasKey ? '🟢 GPT-4o Legal Assistant' : '⚠ No API Key — Limited Mode';
        }
    }

    function addWelcomeMessage() {
        const config = window.NYAAY_CONFIG || {};
        const hasKey = config.OPENAI_API_KEY && config.OPENAI_API_KEY !== 'sk-YOUR_OPENAI_API_KEY_HERE';
        const msg = hasKey
            ? `**Namaste! I'm CourtMate** ⚖ — your GPT-4o powered Indian legal assistant.

I can help with IPC sections, landmark cases, bail procedures, FIR filing, eCourts search, family law, property law, and any other legal query. Ask me anything!`
            : `**Namaste! I'm CourtMate** ⚖ — your Indian legal assistant.

I'm currently in **limited mode**. To unlock full GPT-4o AI responses, click 🔑 above to add your OpenAI API key.

I can still answer common questions about **IPC, bail, FIR, landmark cases**, and more!`;
        addBotMessage(msg);
    }

    // ── Message Rendering ─────────────────────────────────────────
    function addUserMessage(text) {
        const msgsEl = document.getElementById('cmMessages');
        if (!msgsEl) return;
        const el = document.createElement('div');
        el.className = 'cm-msg cm-msg-user';
        const safe = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        el.innerHTML = `<div class="cm-bubble">
            <div class="cm-bubble-text">${safe}</div>
            <div class="cm-bubble-time">${new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</div>
        </div>`;
        msgsEl.appendChild(el);
        msgsEl.scrollTop = msgsEl.scrollHeight;
    }

    function addBotMessage(text) {
        const msgsEl = document.getElementById('cmMessages');
        if (!msgsEl) return;
        const el = document.createElement('div');
        el.className = 'cm-msg cm-msg-bot';
        el.innerHTML = `
            <div class="cm-bot-icon-sm">⚖</div>
            <div class="cm-bubble">
                <div class="cm-bubble-sender">CourtMate</div>
                <div class="cm-bubble-text">${renderMarkdown(text)}</div>
                <div class="cm-bubble-time">${new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</div>
            </div>`;
        msgsEl.appendChild(el);
        msgsEl.scrollTop = msgsEl.scrollHeight;
    }

    function showTypingIndicator() {
        const msgsEl = document.getElementById('cmMessages');
        if (!msgsEl || document.getElementById('cmTypingIndicator')) return;
        const el = document.createElement('div');
        el.className = 'cm-msg cm-msg-bot';
        el.id = 'cmTypingIndicator';
        el.innerHTML = `<div class="cm-bot-icon-sm">⚖</div>
            <div class="cm-bubble"><div class="cm-typing"><span></span><span></span><span></span></div></div>`;
        msgsEl.appendChild(el);
        msgsEl.scrollTop = msgsEl.scrollHeight;
    }

    function removeTypingIndicator() {
        const el = document.getElementById('cmTypingIndicator');
        if (el) el.remove();
    }

    // ── Send message ──────────────────────────────────────────────
    async function sendMessage(userText) {
        if (!userText || !userText.trim() || isTyping) return;
        userText = userText.trim();

        addUserMessage(userText);

        // Hide quick buttons after first message
        const qb = document.getElementById('cmQuickBtns');
        if (qb) qb.style.display = 'none';

        // Build context: include analyzed case if available
        let contextNote = '';
        if (window.currentAnalysis) {
            const ca = window.currentAnalysis;
            contextNote = `\n\n[User's Current Analyzed Case: Type=${ca.caseType}, Score=${ca.score}%, Risk=${ca.risk}, Outcome=${ca.outcome}%]`;
        }

        chatHistory.push({ role: 'user', content: userText + contextNote });

        isTyping = true;
        const sendBtn = document.getElementById('cmSendBtn');
        if (sendBtn) sendBtn.disabled = true;
        showTypingIndicator();

        try {
            const messages = [
                { role: 'system', content: SYSTEM_PROMPT },
                ...chatHistory.slice(-20) // Keep last 20 messages for context
            ];

            const reply = await callOpenAI(messages);
            removeTypingIndicator();
            addBotMessage(reply);
            chatHistory.push({ role: 'assistant', content: reply });
        } catch (e) {
            removeTypingIndicator();
            addBotMessage('⚠ Something went wrong. Please check your API key and internet connection.');
        } finally {
            isTyping = false;
            if (sendBtn) sendBtn.disabled = false;
        }
    }

    // ── Public API ────────────────────────────────────────────────
    window.toggleCourtMate = function () {
        chatOpen = !chatOpen;
        const panel = document.getElementById('courtmatePanel');
        const overlay = document.getElementById('cmOverlay');
        const fab = document.getElementById('courtmateFab');
        if (panel) panel.classList.toggle('open', chatOpen);
        if (overlay) overlay.classList.toggle('active', chatOpen);
        if (fab) fab.classList.toggle('active', chatOpen);
        if (chatOpen) setTimeout(() => { const i = document.getElementById('cmInput'); if (i) i.focus(); }, 400);
    };

    window.sendChatMessage = function () {
        const input = document.getElementById('cmInput');
        if (!input) return;
        const text = input.value;
        input.value = '';
        input.style.height = 'auto';
        sendMessage(text);
    };

    window.sendQuick = function (text) { sendMessage(text); };

    window.handleCmKeydown = function (e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            window.sendChatMessage();
        }
    };

    window.autoResizeCm = function (el) {
        el.style.height = 'auto';
        el.style.height = Math.min(el.scrollHeight, 130) + 'px';
    };

    window.clearChatHistory = function () {
        chatHistory = [];
        const msgsEl = document.getElementById('cmMessages');
        if (msgsEl) msgsEl.innerHTML = '';
        const qb = document.getElementById('cmQuickBtns');
        if (qb) qb.style.display = 'flex';
        addWelcomeMessage();
    };

    window.showApiSetup = function () {
        const banner = document.getElementById('cmApiBanner');
        if (!banner) return;
        banner.style.display = banner.style.display === 'none' ? 'block' : 'none';
        if (banner.style.display === 'block') {
            const input = document.getElementById('cmApiKeyInput');
            if (input) input.focus();
        }
    };

    window.saveApiKey = function () {
        const input = document.getElementById('cmApiKeyInput');
        if (!input || !input.value.trim()) return;
        const key = input.value.trim();
        if (!key.startsWith('sk-')) {
            input.style.borderColor = '#e74c3c';
            addBotMessage('❌ That doesn\'t look like a valid OpenAI API key. Keys start with `sk-`');
            return;
        }
        // Update config at runtime
        if (!window.NYAAY_CONFIG) window.NYAAY_CONFIG = {};
        window.NYAAY_CONFIG.OPENAI_API_KEY = key;
        // Persist in sessionStorage for this session
        sessionStorage.setItem('nyaay_openai_key', key);

        const banner = document.getElementById('cmApiBanner');
        if (banner) banner.style.display = 'none';
        input.value = '';
        checkApiKeyStatus();
        addBotMessage('✅ **API key saved!** I\'m now powered by GPT-4o. Ask me anything about Indian law!');
    };

    window.CourtMate = { sendMessage, chatHistory };

    // ── Restore session-saved key ─────────────────────────────────
    const sessionKey = sessionStorage.getItem('nyaay_openai_key');
    if (sessionKey) {
        if (!window.NYAAY_CONFIG) window.NYAAY_CONFIG = {};
        window.NYAAY_CONFIG.OPENAI_API_KEY = sessionKey;
    }

    // ── Init ──────────────────────────────────────────────────────
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', buildChatUI);
    } else {
        buildChatUI();
    }
})();
