// VaultAutoHit Website — script.js

// ─── Config ───
const API_BASE = 'YOUR_API_URL'; // Replace with your API URL e.g. https://yourdomain.com/api.php

// ─── Navbar scroll effect ───
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');
}, { passive: true });

// ─── Smooth scroll for nav links ───
document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
        const target = document.querySelector(a.getAttribute('href'));
        if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

// ─── Hamburger / mobile nav ───
const hamburger = document.getElementById('hamburger');
if (hamburger) {
    hamburger.addEventListener('click', () => {
        const links = document.querySelector('.nav-links');
        links.style.display = links.style.display === 'flex' ? 'none' : 'flex';
        links.style.flexDirection = 'column';
        links.style.position = 'absolute';
        links.style.top = '70px';
        links.style.right = '24px';
        links.style.background = '#0d1220';
        links.style.border = '1px solid rgba(255,255,255,0.08)';
        links.style.borderRadius = '12px';
        links.style.padding = '16px 24px';
        links.style.gap = '16px';
        links.style.zIndex = '200';
    });
}

// ─── Fetch & display live stats ───
async function fetchStats() {
    if (!API_BASE || API_BASE === 'YOUR_API_URL') {
        setStatFallback();
        return;
    }
    try {
        const url = `${API_BASE}?action=stats`;
        const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
        const data = await res.json();
        if (data.success) {
            animateNumber('statUsers', data.total_users || 0);
            animateNumber('statHits', data.total_hits || 0);
            animateNumber('statAttempts', data.total_attempts || 0);
            animateNumber('liveUsers', data.total_users || 0);
            animateNumber('liveHits', data.total_hits || 0);
            animateNumber('liveAttempts', data.total_attempts || 0);
        } else {
            setStatFallback();
        }
    } catch (e) {
        setStatFallback();
    }
}

function setStatFallback() {
    const placeholders = {
        statUsers: 500, statHits: 12804, statAttempts: 98432,
        liveUsers: 500, liveHits: 12804, liveAttempts: 98432
    };
    for (const [id, val] of Object.entries(placeholders)) {
        animateNumber(id, val);
    }
}

function animateNumber(id, target) {
    const el = document.getElementById(id);
    if (!el) return;
    const start = 0;
    const duration = 1800;
    const startTime = performance.now();
    function step(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.floor(eased * target);
        el.textContent = current.toLocaleString();
        if (progress < 1) requestAnimationFrame(step);
        else el.textContent = target.toLocaleString();
    }
    requestAnimationFrame(step);
}

// ─── Intersection Observer for AOS-like animations ───
const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -50px 0px' };
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const delay = entry.target.dataset.delay || 0;
            setTimeout(() => {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }, parseInt(delay));
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

document.querySelectorAll('[data-aos]').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
});

// Also animate feat-cards
document.querySelectorAll('.feat-card').forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = `opacity 0.5s ease ${i * 80}ms, transform 0.5s ease ${i * 80}ms`;
    observer.observe(el);
});

// ─── Extension preview card animation ───
const cardNumbers = [
    '4532 0151 1234 5678 | 09 | 27 | 123',
    '5425 2334 3010 9903 | 11 | 26 | 847',
    '4916 3385 7221 9876 | 03 | 28 | 412',
    '4111 1111 1111 1111 | 06 | 25 | 737',
];
let cardIdx = 0;
const extCard = document.querySelector('.ext-card');
const cardHits = document.getElementById('cardHits');
const cardAttempts = document.getElementById('cardAttempts');
let hitCount = 247;
let attemptCount = 1834;

function cycleCard() {
    if (!extCard) return;
    extCard.style.opacity = '0';
    setTimeout(() => {
        cardIdx = (cardIdx + 1) % cardNumbers.length;
        extCard.textContent = cardNumbers[cardIdx];
        extCard.style.opacity = '1';
        extCard.style.transition = 'opacity 0.3s ease';
        // Bump attempt counter sometimes
        attemptCount += Math.floor(Math.random() * 8) + 1;
        if (cardAttempts) cardAttempts.textContent = attemptCount.toLocaleString();
        // Occasional hits
        if (Math.random() < 0.3) {
            hitCount++;
            if (cardHits) cardHits.textContent = hitCount.toLocaleString();
        }
    }, 300);
}
setInterval(cycleCard, 2800);

// ─── Init ───
window.addEventListener('DOMContentLoaded', () => {
    fetchStats();
    // Re-fetch every 60 seconds
    setInterval(fetchStats, 60000);
});
