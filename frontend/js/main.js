/* ================================================================
   NYAAY AI — main.js (Homepage)
   ================================================================ */

// ── Background Canvas Particles ──────────────────────────────────
const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');
let particles = [];

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

class Particle {
    constructor() { this.reset(); }
    reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 1.5 + 0.3;
        this.speedX = (Math.random() - 0.5) * 0.4;
        this.speedY = (Math.random() - 0.5) * 0.4;
        this.opacity = Math.random() * 0.5 + 0.1;
        this.color = Math.random() > 0.7 ? '#c9a84c' : '#f0ede8';
    }
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.opacity += (Math.random() - 0.5) * 0.005;
        this.opacity = Math.max(0.05, Math.min(0.6, this.opacity));
        if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) this.reset();
    }
    draw() {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

function initParticles() {
    particles = [];
    for (let i = 0; i < 120; i++) particles.push(new Particle());
}

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(); p.draw(); });

    // Draw subtle connecting lines
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 80) {
                ctx.save();
                ctx.globalAlpha = (1 - dist / 80) * 0.06;
                ctx.strokeStyle = '#c9a84c';
                ctx.lineWidth = 0.5;
                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.stroke();
                ctx.restore();
            }
        }
    }
    requestAnimationFrame(animateParticles);
}

// ── Bot Speech Typewriter ─────────────────────────────────────────
const botMessages = [
    "Initializing legal intelligence...",
    "Analyzing case law databases...",
    "Ready to assess case strengths & risks.",
    "Enter your case. Justice awaits.",
    "AI-powered legal analysis — fast, precise, confidential.",
    "Trusted by lawyers. Built for the courtroom.",
];

let msgIndex = 0;
let charIndex = 0;
let isDeleting = false;
const speechEl = document.getElementById('speech-text');

function typeSpeech() {
    if (!speechEl) return;
    const current = botMessages[msgIndex];
    if (!isDeleting) {
        speechEl.textContent = current.substring(0, charIndex + 1);
        charIndex++;
        if (charIndex === current.length) {
            isDeleting = true;
            setTimeout(typeSpeech, 2500);
            return;
        }
    } else {
        speechEl.textContent = current.substring(0, charIndex - 1);
        charIndex--;
        if (charIndex === 0) {
            isDeleting = false;
            msgIndex = (msgIndex + 1) % botMessages.length;
        }
    }
    setTimeout(typeSpeech, isDeleting ? 40 : 60);
}

// ── Stat Number Counter ───────────────────────────────────────────
function animateStats() {
    document.querySelectorAll('.stat-num').forEach(el => {
        const target = parseInt(el.dataset.target);
        let current = 0;
        const step = target / 60;
        const timer = setInterval(() => {
            current += step;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            el.textContent = Math.floor(current);
        }, 25);
    });
}

// ── Feature Card Intersection Observer ───────────────────────────
function setupFeatureCards() {
    const cards = document.querySelectorAll('.feature-card');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const delay = parseInt(entry.target.dataset.delay) || 0;
                setTimeout(() => entry.target.classList.add('visible'), delay);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });
    cards.forEach(card => observer.observe(card));
}

// ── Navbar scroll effect ──────────────────────────────────────────
function setupNavbar() {
    const nav = document.getElementById('navbar');
    if (!nav) return;
    window.addEventListener('scroll', () => {
        nav.classList.toggle('scrolled', window.scrollY > 50);
    });
}

// ── Stats section observer ────────────────────────────────────────
function setupStats() {
    const statsBar = document.querySelector('.stats-bar');
    if (!statsBar) return;
    let animated = false;
    const observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && !animated) {
            animated = true;
            animateStats();
        }
    });
    observer.observe(statsBar);
}

// ── Init ──────────────────────────────────────────────────────────
window.addEventListener('resize', () => { resizeCanvas(); });

document.addEventListener('DOMContentLoaded', () => {
    resizeCanvas();
    initParticles();
    animateParticles();
    setTimeout(typeSpeech, 800);
    setupNavbar();
    setupFeatureCards();
    setupStats();
});
