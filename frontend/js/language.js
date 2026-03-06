/* ================================================================
   NYAAY AI / CourtMate — language.js  (v2 — FIXED)
   Indian Language Selector — 22 Official Languages
   Uses MyMemory Translation API (free, no key, works everywhere)
   Falls back to Google Translate widget if available
   ================================================================ */

(function () {
    'use strict';

    const STORAGE_KEY = 'nyaay_lang';

    // All 22 official Indian languages + English
    const INDIAN_LANGUAGES = [
        { code: 'en', name: 'English', native: 'English', gt: 'en' },
        { code: 'hi', name: 'Hindi', native: 'हिंदी', gt: 'hi' },
        { code: 'bn', name: 'Bengali', native: 'বাংলা', gt: 'bn' },
        { code: 'te', name: 'Telugu', native: 'తెలుగు', gt: 'te' },
        { code: 'mr', name: 'Marathi', native: 'मराठी', gt: 'mr' },
        { code: 'ta', name: 'Tamil', native: 'தமிழ்', gt: 'ta' },
        { code: 'ur', name: 'Urdu', native: 'اردو', gt: 'ur' },
        { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી', gt: 'gu' },
        { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ', gt: 'kn' },
        { code: 'ml', name: 'Malayalam', native: 'മലയാളം', gt: 'ml' },
        { code: 'or', name: 'Odia', native: 'ଓଡ଼ିଆ', gt: 'or' },
        { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ', gt: 'pa' },
        { code: 'as', name: 'Assamese', native: 'অসমীয়া', gt: 'as' },
        { code: 'mai', name: 'Maithili', native: 'मैथिली', gt: 'hi' }, // fallback to hi
        { code: 'ks', name: 'Kashmiri', native: 'کٲشُر', gt: 'ur' }, // fallback to ur
        { code: 'ne', name: 'Nepali', native: 'नेपाली', gt: 'ne' },
        { code: 'sd', name: 'Sindhi', native: 'سنڌي', gt: 'sd' },
        { code: 'kok', name: 'Konkani', native: 'कोंकणी', gt: 'hi' }, // fallback to hi
        { code: 'mni', name: 'Manipuri', native: 'মৈতৈলোন্', gt: 'bn' }, // fallback to bn
        { code: 'sa', name: 'Sanskrit', native: 'संस्कृतम्', gt: 'sa' },
        { code: 'doi', name: 'Dogri', native: 'डोगरी', gt: 'hi' }, // fallback to hi
        { code: 'sat', name: 'Santali', native: 'ᱥᱟᱱᱛᱟᱲᱤ', gt: 'hi' }, // fallback to hi
        { code: 'bo', name: 'Bodo', native: 'बड़ो', gt: 'hi' }, // fallback to hi
    ];

    let dropdownOpen = false;
    let isTranslating = false;

    // ── Storage helpers ──────────────────────────────────────────
    function getCurrentLang() { return localStorage.getItem(STORAGE_KEY) || 'en'; }
    function getLangData(code) { return INDIAN_LANGUAGES.find(l => l.code === code); }

    // ── MyMemory API Translation ─────────────────────────────────
    // Translates text using MyMemory API (free, CORS-friendly)
    async function translateText(text, targetLang) {
        if (!text || !text.trim() || targetLang === 'en') return text;
        try {
            const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|${targetLang}`;
            const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
            if (!res.ok) return text;
            const data = await res.json();
            return data.responseData?.translatedText || text;
        } catch (e) {
            return text;
        }
    }

    // Walk text nodes in an element and translate them
    async function translateElement(el, targetLang) {
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
            acceptNode: (node) => {
                const p = node.parentElement;
                if (!p) return NodeFilter.FILTER_REJECT;
                const tag = p.tagName;
                if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'META', 'LINK'].includes(tag)) return NodeFilter.FILTER_REJECT;
                if (p.classList.contains('lang-native') || p.classList.contains('cm-footer-note')) return NodeFilter.FILTER_REJECT;
                return node.textContent.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
            }
        });

        const nodes = [];
        let node;
        while ((node = walker.nextNode())) nodes.push(node);

        // Batch translate (up to 50 nodes at a time to avoid API rate limits)
        const batch = nodes.slice(0, 60);
        for (const n of batch) {
            const original = n.textContent;
            if (!n._originalText) n._originalText = original;
            if (original.trim().length < 2) continue;
            const translated = await translateText(original, targetLang);
            if (translated && translated !== original) n.textContent = translated;
        }
    }

    // Restore original text
    function restoreOriginalText() {
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
        let node;
        while ((node = walker.nextNode())) {
            if (node._originalText !== undefined) {
                node.textContent = node._originalText;
                delete node._originalText;
            }
        }
    }

    // ── Main setLanguage ─────────────────────────────────────────
    async function setLanguage(code) {
        if (isTranslating) return;
        const lang = getLangData(code);
        localStorage.setItem(STORAGE_KEY, code);

        // Update all button labels immediately
        document.querySelectorAll('.lang-btn-label').forEach(el => {
            el.textContent = lang ? lang.native : 'English';
        });

        // Mark active in dropdown
        document.querySelectorAll('.lang-option').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.code === code);
        });

        closeDropdown();

        if (code === 'en') {
            showToast('🌐 Showing original English');
            restoreOriginalText();
            return;
        }

        // Determine Google Translate language code
        const gtCode = lang ? lang.gt : code;

        // Try Google Translate widget first (if loaded)
        const select = document.querySelector('.goog-te-combo');
        if (select) {
            select.value = gtCode;
            select.dispatchEvent(new Event('change'));
            showToast(`🌐 Translating to ${lang ? lang.native : code}...`);
            return;
        }

        // Fallback: MyMemory API translation
        isTranslating = true;
        showToast(`🌐 Translating to ${lang ? lang.native : code}...`);

        try {
            await translateElement(document.body, gtCode);
            showToast(`✅ Translation to ${lang ? lang.native : code} complete`);
        } catch (e) {
            showToast('⚠ Translation failed. Check your internet connection.');
        } finally {
            isTranslating = false;
        }
    }

    // ── Google Translate widget injection ────────────────────────
    // Injected silently in background — not relied upon
    function injectGoogleTranslate() {
        if (document.getElementById('google-translate-elem')) return;
        const div = document.createElement('div');
        div.id = 'google-translate-elem';
        div.style.cssText = 'position:absolute;top:-9999px;left:-9999px;width:1px;height:1px;overflow:hidden;';
        document.body.appendChild(div);

        window.googleTranslateElementInit = function () {
            try {
                new google.translate.TranslateElement({
                    pageLanguage: 'en',
                    includedLanguages: 'hi,bn,te,mr,ta,ur,gu,kn,ml,or,pa,as,ne,sd,sa',
                    layout: google.translate.TranslateElement.InlineLayout.SIMPLE,
                    autoDisplay: false
                }, 'google-translate-elem');
            } catch (e) { /* silently fail */ }
        };

        const script = document.createElement('script');
        script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
        script.async = true;
        script.onerror = function () { /* Google Translate unavailable, MyMemory fallback will handle */ };
        document.head.appendChild(script);
    }

    // ── Dropdown builder ─────────────────────────────────────────
    function buildDropdown(containerId) {
        const currentCode = getCurrentLang();
        const div = document.createElement('div');
        div.className = 'lang-dropdown';
        div.id = containerId;
        div.innerHTML = `
            <div class="lang-dropdown-header">🇮🇳 &nbsp;Select Language</div>
            <div class="lang-list">
                ${INDIAN_LANGUAGES.map(l => `
                    <button class="lang-option ${currentCode === l.code ? 'active' : ''}"
                            data-code="${l.code}"
                            onclick="window.selectLanguage('${l.code}')">
                        <span class="lang-native">${l.native}</span>
                        <span class="lang-english">${l.name}</span>
                    </button>
                `).join('')}
            </div>
        `;
        return div;
    }

    function toggleDropdown(event) {
        event.stopPropagation();
        const btn = event.currentTarget || event.target;
        const wrap = btn.closest('.lang-selector-wrap');
        if (!wrap) return;
        const dropdown = wrap.querySelector('.lang-dropdown');
        if (!dropdown) return;
        dropdownOpen = !dropdown.classList.contains('open');
        // Close all others
        document.querySelectorAll('.lang-dropdown.open').forEach(d => d.classList.remove('open'));
        if (dropdownOpen) dropdown.classList.add('open');
    }

    function closeDropdown() {
        dropdownOpen = false;
        document.querySelectorAll('.lang-dropdown').forEach(d => d.classList.remove('open'));
    }

    // ── Toast ────────────────────────────────────────────────────
    function showToast(msg) {
        const existing = document.getElementById('lang-toast');
        if (existing) existing.remove();
        const toast = document.createElement('div');
        toast.id = 'lang-toast';
        toast.className = 'nyaay-toast';
        toast.textContent = msg;
        document.body.appendChild(toast);
        requestAnimationFrame(() => {
            requestAnimationFrame(() => toast.classList.add('show'));
        });
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 400);
        }, 2800);
    }

    // ── Setup ────────────────────────────────────────────────────
    let dropdownCounter = 0;
    function setupLanguageButtons() {
        document.querySelectorAll('.lang-selector-wrap').forEach(wrap => {
            if (wrap.querySelector('.lang-dropdown')) return; // already done
            dropdownCounter++;
            const id = 'langDropdown_' + dropdownCounter;
            wrap.appendChild(buildDropdown(id));
        });

        // Init Google Translate silently in background
        setTimeout(injectGoogleTranslate, 1000);

        // Close on outside click
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.lang-selector-wrap')) closeDropdown();
        });

        // Restore button labels
        const currentCode = getCurrentLang();
        const langData = getLangData(currentCode);
        document.querySelectorAll('.lang-btn-label').forEach(el => {
            el.textContent = langData ? langData.native : 'English';
        });
    }

    // ── Public API ────────────────────────────────────────────────
    window.toggleLangDropdown = toggleDropdown;
    window.selectLanguage = setLanguage;

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', setupLanguageButtons);
    } else {
        setupLanguageButtons();
    }
})();
