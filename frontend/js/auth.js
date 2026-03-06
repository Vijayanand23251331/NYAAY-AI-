/* ================================================================
   NYAAY AI — auth.js (Login Page)
   ================================================================ */

// Background canvas for login page
const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

// Floating scales of justice animation
let scales = [];
class Scale {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 16 + 8;
        this.opacity = Math.random() * 0.08 + 0.02;
        this.vy = -Math.random() * 0.3 - 0.1;
        this.vx = (Math.random() - 0.5) * 0.15;
    }
    update() {
        this.y += this.vy;
        this.x += this.vx;
        this.opacity *= 0.998;
        if (this.y < -50 || this.opacity < 0.01) {
            this.x = Math.random() * canvas.width;
            this.y = canvas.height + 50;
            this.opacity = Math.random() * 0.08 + 0.02;
        }
    }
    draw() {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.font = `${this.size}px serif`;
        ctx.fillStyle = '#c9a84c';
        ctx.fillText('⚖', this.x, this.y);
        ctx.restore();
    }
}

function initScales() {
    scales = [];
    for (let i = 0; i < 30; i++) {
        const s = new Scale();
        s.y = Math.random() * canvas.height;
        scales.push(s);
    }
}

function animateScales() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    scales.forEach(s => { s.update(); s.draw(); });
    requestAnimationFrame(animateScales);
}

// ── Login Handler ─────────────────────────────────────────────────
function handleLogin(event) {
    event.preventDefault();
    const barId = document.getElementById('barId').value.trim();
    const password = document.getElementById('password').value;
    const btn = document.getElementById('loginBtn');
    const btnText = document.getElementById('login-btn-text');

    if (!barId || !password) return;

    btn.disabled = true;
    btnText.textContent = '🔄 Authenticating...';
    btn.style.opacity = '0.8';

    // Simulate secure authentication
    setTimeout(() => {
        // Store lawyer session data
        sessionStorage.setItem('nyaay_lawyer', JSON.stringify({
            name: `Adv. ${extractNameFromBarId(barId)}`,
            barId: barId,
            loginTime: new Date().toISOString()
        }));

        btnText.textContent = '✅ Access Granted — Redirecting...';
        btn.style.background = 'linear-gradient(135deg, #27ae60, #2ecc71)';

        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 800);
    }, 1800);
}

function extractNameFromBarId(barId) {
    // Extract state code to personalize
    const parts = barId.split('/');
    if (parts.length > 1) return `${parts[1]} Counsel`;
    return 'Legal Counsel';
}

function togglePassword() {
    const pwd = document.getElementById('password');
    pwd.type = pwd.type === 'password' ? 'text' : 'password';
}

// ── Init ──────────────────────────────────────────────────────────
window.addEventListener('resize', resizeCanvas);

document.addEventListener('DOMContentLoaded', () => {
    resizeCanvas();
    initScales();
    animateScales();

    // If already logged in, go to dashboard
    const session = sessionStorage.getItem('nyaay_lawyer');
    if (session) {
        // Don't auto-redirect on login page, let them re-authenticate
    }
});
