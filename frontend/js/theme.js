/* ================================================================
   NYAAY AI / CourtMate — theme.js  (v2 — FIXED)
   Dark / Light Theme Toggle with CSS Variable Injection
   Fix: Injects CSS variables directly via <style> tag to work
   before/after stylesheet loads, regardless of load order.
   ================================================================ */

(function () {
    'use strict';

    const STORAGE_KEY = 'nyaay_theme';
    const STYLE_ID = 'nyaay-theme-overrides';

    /* ── CSS variable sets ────────────────────────────────────── */
    const THEMES = {
        dark: {
            '--gold': '#c9a84c',
            '--gold-light': '#e8c97a',
            '--gold-dark': '#8a6d2a',
            '--navy': '#0a0e1a',
            '--navy-mid': '#0f1628',
            '--navy-light': '#1a2340',
            '--navy-card': '#141c30',
            '--navy-border': '#1e2e50',
            '--white': '#f0ede8',
            '--white-dim': 'rgba(240, 237, 232, 0.7)',
            '--white-faint': 'rgba(240, 237, 232, 0.15)',
            '--shadow': '0 8px 32px rgba(0,0,0,0.5)',
            '--glow': '0 0 20px rgba(201,168,76,0.4)',
            '--bg-body': '#0a0e1a',
            '--bg-card': '#141c30',
            '--text-main': '#f0ede8',
            '--border-main': '#1e2e50',
        },
        light: {
            '--gold': '#b8860b',
            '--gold-light': '#c9a84c',
            '--gold-dark': '#8a6d2a',
            '--navy': '#f5f0e8',
            '--navy-mid': '#ede8dc',
            '--navy-light': '#e2dbd0',
            '--navy-card': '#faf7f2',
            '--navy-border': '#d6cfc4',
            '--white': '#1a1a2e',
            '--white-dim': 'rgba(26,26,46,0.7)',
            '--white-faint': 'rgba(26,26,46,0.12)',
            '--shadow': '0 8px 32px rgba(0,0,0,0.12)',
            '--glow': '0 0 20px rgba(184,134,11,0.3)',
            '--bg-body': '#f5f0e8',
            '--bg-card': '#faf7f2',
            '--text-main': '#1a1a2e',
            '--border-main': '#d6cfc4',
        }
    };

    /* ── Extra element-level overrides ──────────────────────────── */
    const LIGHT_EXTRA_CSS = `
        body { background: #f5f0e8 !important; color: #1a1a2e !important; }
        .navbar { background: rgba(245,240,232,0.95) !important; border-bottom-color: rgba(184,134,11,0.2) !important; }
        .navbar.scrolled { background: rgba(245,240,232,0.99) !important; box-shadow: 0 4px 20px rgba(0,0,0,0.1) !important; }
        .nav-links a { color: rgba(26,26,46,0.75) !important; }
        .nav-links a:hover { color: #b8860b !important; }
        .btn-login { color: #fff !important; }
        .bg-overlay { background: linear-gradient(to bottom, rgba(245,240,232,0.7), rgba(245,240,232,0.55) 40%, rgba(245,240,232,0.92) 100%) !important; }
        .feature-card { background: rgba(250,247,242,0.95) !important; border-color: rgba(184,134,11,0.2) !important; }
        .step { background: rgba(250,247,242,0.95) !important; border-color: rgba(184,134,11,0.2) !important; }
        .stats-bar { background: rgba(0,0,0,0.04) !important; border-color: rgba(184,134,11,0.15) !important; }
        .confidential-card { background: rgba(250,247,242,0.95) !important; border-color: rgba(184,134,11,0.2) !important; }
        .footer { background: rgba(237,232,220,0.97) !important; border-top-color: rgba(184,134,11,0.2) !important; }
        /* Dashboard */
        .dashboard-page { background: #f5f0e8 !important; }
        .sidebar { background: rgba(245,240,232,0.98) !important; border-right-color: rgba(184,134,11,0.18) !important; }
        .sidebar-brand { color: #1a1a2e !important; }
        .nav-item { color: rgba(26,26,46,0.7) !important; }
        .nav-item:hover { background: rgba(184,134,11,0.08) !important; color: #1a1a2e !important; }
        .nav-item.active { background: rgba(184,134,11,0.12) !important; color: #8a6d2a !important; box-shadow: inset 3px 0 0 #b8860b !important; }
        .topbar { background: rgba(245,240,232,0.96) !important; border-bottom-color: rgba(184,134,11,0.18) !important; }
        .topbar-title, .topbar-right, .topbar-right span { color: #1a1a2e !important; }
        .sidebar-toggle { border-color: rgba(184,134,11,0.22) !important; color: #1a1a2e !important; }
        .card, .result-card, .dash-card { background: #faf7f2 !important; border-color: #d6cfc4 !important; }
        .analyzing-state, .results-placeholder { background: #faf7f2 !important; border-color: rgba(184,134,11,0.18) !important; }
        .form-group textarea, .form-group input, .form-group select { background: rgba(0,0,0,0.04) !important; border-color: rgba(184,134,11,0.2) !important; color: #1a1a2e !important; }
        .form-group textarea:focus, .form-group input:focus, .form-group select:focus { border-color: #b8860b !important; }
        .case-type-btn { background: rgba(0,0,0,0.03) !important; border-color: rgba(184,134,11,0.2) !important; color: #1a1a2e !important; }
        .case-type-btn.active { border-color: #b8860b !important; background: rgba(184,134,11,0.09) !important; }
        .element-item { background: rgba(0,0,0,0.03) !important; border-color: rgba(184,134,11,0.1) !important; }
        .section-item { background: rgba(41,128,185,0.06) !important; }
        .strategy-item { background: rgba(39,174,96,0.04) !important; }
        .prog-step { background: rgba(0,0,0,0.03) !important; }
        .draft-output-panel { background: #faf7f2 !important; border-color: #d6cfc4 !important; }
        /* Login */
        .login-card { background: rgba(250,247,242,0.98) !important; border-color: rgba(184,134,11,0.22) !important; }
        .login-left { background: rgba(26,26,46,0.04) !important; }
        .login-notice { background: rgba(184,134,11,0.08) !important; border-color: rgba(184,134,11,0.18) !important; color: #8a6d2a !important; }
        input { background: rgba(0,0,0,0.04) !important; border-color: rgba(184,134,11,0.2) !important; color: #1a1a2e !important; }
        input::placeholder { color: rgba(26,26,46,0.38) !important; }
        /* Chat panel */
        .courtmate-panel { background: rgba(250,247,242,0.99) !important; border-left-color: rgba(184,134,11,0.18) !important; }
        .cm-header { background: rgba(184,134,11,0.06) !important; }
        .cm-msg-bot .cm-bubble-text { background: rgba(0,0,0,0.04) !important; border-color: rgba(184,134,11,0.12) !important; color: #1a1a2e !important; }
        .cm-input { background: rgba(0,0,0,0.04) !important; color: #1a1a2e !important; }
        .cm-messages { background: transparent !important; }
        .sw-col li { color: rgba(26,26,46,0.75) !important; }
        .section-desc, .strategy-item-desc, .outcome-label { color: rgba(26,26,46,0.65) !important; }
        /* eCourts cards */
        .similar-cases-card { background: rgba(235,245,255,0.8) !important; border-color: rgba(52,152,219,0.18) !important; }
        .ecourt-case-card { background: rgba(52,152,219,0.04) !important; border-color: rgba(52,152,219,0.15) !important; }
        .ecc-name, .ecc-summary { color: #1a1a2e !important; }
    `;

    const DARK_EXTRA_CSS = `
        body { background: #0a0e1a !important; color: #f0ede8 !important; }
    `;

    /* ── Inject / update the <style> block ────────────────────── */
    function injectThemeStyle(theme) {
        let style = document.getElementById(STYLE_ID);
        if (!style) {
            style = document.createElement('style');
            style.id = STYLE_ID;
            // Insert as first child of head for lowest priority (overridden by later sheets)
            // Actually insert LAST so it wins over everything
            document.head.appendChild(style);
        }

        const vars = THEMES[theme] || THEMES.dark;
        const varCSS = Object.entries(vars).map(([k, v]) => `    ${k}: ${v};`).join('\n');
        const extraCSS = theme === 'light' ? LIGHT_EXTRA_CSS : DARK_EXTRA_CSS;

        style.textContent = `:root {\n${varCSS}\n}\n${extraCSS}`;
    }

    /* ── Apply theme ─────────────────────────────────────────── */
    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem(STORAGE_KEY, theme);
        injectThemeStyle(theme);
        updateButtons(theme);
    }

    function updateButtons(theme) {
        document.querySelectorAll('.theme-toggle-btn').forEach(btn => {
            if (theme === 'dark') {
                btn.innerHTML = '<span class="theme-icon">☀</span><span class="theme-label">Light</span>';
                btn.title = 'Switch to Light Mode';
            } else {
                btn.innerHTML = '<span class="theme-icon">🌙</span><span class="theme-label">Dark</span>';
                btn.title = 'Switch to Dark Mode';
            }
        });
    }

    /* ── Toggle ──────────────────────────────────────────────── */
    window.toggleTheme = function () {
        const current = localStorage.getItem(STORAGE_KEY) || 'dark';
        applyTheme(current === 'dark' ? 'light' : 'dark');
    };

    /* ── Init: run immediately (in <head>) ───────────────────── */
    const savedTheme = localStorage.getItem(STORAGE_KEY) || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    // Inject before DOM ready so there's no flash
    if (document.head) {
        injectThemeStyle(savedTheme);
    }

    /* ── After DOM ready: attach listeners & re-sync buttons ─── */
    function onReady() {
        injectThemeStyle(savedTheme);
        updateButtons(savedTheme);
        document.querySelectorAll('.theme-toggle-btn').forEach(btn => {
            btn.addEventListener('click', window.toggleTheme);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', onReady);
    } else {
        onReady();
    }
})();
