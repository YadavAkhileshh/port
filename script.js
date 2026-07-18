const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    direction: 'vertical',
    gestureDirection: 'vertical',
    smooth: true,
    mouseMultiplier: 1,
    smoothTouch: false,
    touchMultiplier: 2,
    infinite: false,
});

function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

const cursorDot = document.querySelector('.cursor-dot');
const cursorOutline = document.querySelector('.cursor-outline');
let isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

function addHoverEffect(el) {
    if (!isTouchDevice && cursorOutline && el) {
        el.addEventListener('mouseenter', () => {
            cursorOutline.style.width = '60px';
            cursorOutline.style.height = '60px';
            cursorOutline.style.backgroundColor = 'rgba(255,255,255,0.05)';
        });
        el.addEventListener('mouseleave', () => {
            cursorOutline.style.width = '40px';
            cursorOutline.style.height = '40px';
            cursorOutline.style.backgroundColor = 'transparent';
        });
    }
}

if (!isTouchDevice && cursorDot && cursorOutline) {
    window.addEventListener('mousemove', (e) => {
        cursorDot.style.left = `${e.clientX}px`;
        cursorDot.style.top = `${e.clientY}px`;
        cursorOutline.animate(
            { left: `${e.clientX}px`, top: `${e.clientY}px` },
            { duration: 500, fill: 'forwards' }
        );
    });

    const hoverEls = document.querySelectorAll('a, button, .tab, .project-card, .magnetic');
    hoverEls.forEach(addHoverEffect);
}

const mouseGlow = document.querySelector('.mouse-glow');
if (mouseGlow && !isTouchDevice) {
    let glowX = window.innerWidth / 2;
    let glowY = window.innerHeight / 2;
    let currentX = glowX;
    let currentY = glowY;

    window.addEventListener('mousemove', (e) => {
        glowX = e.clientX;
        glowY = e.clientY;
    });

    function animateGlow() {
        currentX += (glowX - currentX) * 0.06;
        currentY += (glowY - currentY) * 0.06;
        mouseGlow.style.left = `${currentX}px`;
        mouseGlow.style.top = `${currentY}px`;
        requestAnimationFrame(animateGlow);
    }
    animateGlow();
}

function initWordReveal() {
    document.querySelectorAll('[data-word-reveal]').forEach((p) => {
        const words = p.textContent.trim().split(/\s+/);
        p.innerHTML = words.map(w => `<span class="word">${w}</span>`).join(' ');
    });

    const words = document.querySelectorAll('.word');
    if (!words.length) return;

    const allWords = Array.from(words);

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                const start = allWords.indexOf(entry.target);
                allWords.slice(start).forEach((w, i) => {
                    setTimeout(() => w.classList.add('is-visible'), i * 40);
                });
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });

    document.querySelectorAll('[data-word-reveal]').forEach((p) => {
        const first = p.querySelector('.word');
        if (first) observer.observe(first);
    });
}

const aiProjectsContainer = document.getElementById('ai-projects-container');
const webProjectsContainer = document.getElementById('web-projects-container');
const npmProjectsContainer = document.getElementById('npm-projects-container');
const tabs = document.querySelectorAll('.tab');

function renderProjects() {
    if (aiProjectsContainer) aiProjectsContainer.innerHTML = '';
    if (webProjectsContainer) webProjectsContainer.innerHTML = '';
    if (npmProjectsContainer) npmProjectsContainer.innerHTML = '';

    PROJECT_DATA.forEach((proj) => {
        const card = document.createElement('div');
        const linkText = proj.category === 'npm' ? 'View Package' : 'View Project';
        card.className = 'project-card card-hidden';
        card.innerHTML = `
            <h3>${proj.title}</h3>
            <p>${proj.description}</p>
            <div class="project-links">
                <a href="${proj.link}" target="_blank" class="magnetic">
                    ${linkText}
                    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4.5 10.5L10.5 4.5M10.5 4.5V10.125M10.5 4.5H4.875" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </a>
            </div>
        `;

        addHoverEffect(card);
        const link = card.querySelector('a');
        if (link) addHoverEffect(link);

        if (proj.category === 'ai' && aiProjectsContainer) {
            aiProjectsContainer.appendChild(card);
        } else if (proj.category === 'npm' && npmProjectsContainer) {
            npmProjectsContainer.appendChild(card);
        } else if (webProjectsContainer) {
            webProjectsContainer.appendChild(card);
        }
    });

    initCardReveal();
}

function initCardReveal() {
    const cards = document.querySelectorAll('.project-card.card-hidden');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                const siblings = Array.from(entry.target.parentElement.children);
                const index = siblings.indexOf(entry.target);
                setTimeout(() => {
                    entry.target.classList.remove('card-hidden');
                    entry.target.classList.add('card-visible');
                }, index * 80);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    cards.forEach(c => observer.observe(c));
}

tabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
        tabs.forEach(t => t.classList.remove('active'));
        e.target.classList.add('active');
        const cat = e.target.getAttribute('data-target');

        document.querySelectorAll('.projects-grid').forEach(grid => {
            grid.classList.remove('active');
        });
        document.getElementById(cat + '-projects-container').classList.add('active');

        setTimeout(initCardReveal, 50);
        if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
    });
});

if (typeof gsap !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);

    document.addEventListener('DOMContentLoaded', () => {
        renderProjects();
        initWordReveal();

        const tl = gsap.timeline();
        tl.from('.hero-giant .reveal-text', { y: 150, opacity: 0, duration: 1.2, stagger: 0.15, ease: 'power4.out' })
          .from('.hero-bio', { y: 30, opacity: 0, duration: 0.8, ease: 'power3.out' }, '-=0.6')
          .from('.hero-links a', { y: 10, opacity: 0, duration: 0.6, stagger: 0.08, ease: 'power2.out' }, '-=0.4')
          .from('.marquee-container', { opacity: 0, duration: 1 }, '-=0.5');

        const statusTextEl = document.querySelector('.status-text');
        const statusDotEl = document.querySelector('.status-dot');
        if (statusTextEl && statusDotEl) {
            const h = new Date().getHours();
            if (h >= 3 && h < 7) {
                statusTextEl.innerText = 'Sleeping (3 AM - 7 AM)';
                statusDotEl.style.backgroundColor = '#5c7cfa';
                statusDotEl.style.boxShadow = '0 0 8px #5c7cfa';
            } else {
                statusTextEl.innerText = 'Building AI Agent';
                statusDotEl.style.backgroundColor = '#00ff88';
                statusDotEl.style.boxShadow = '0 0 8px #00ff88';
            }
        }

        window.addEventListener('scroll', () => {
            const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
            const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
            const el = document.querySelector('.scroll-progress');
            if (el) el.style.width = ((winScroll / height) * 100) + '%';
        });

        console.log('%c Designed & Built by Akhilesh Yadav ', 'background: #030303; color: #fff; font-size: 14px; font-weight: bold; padding: 10px; border: 1px solid rgba(255,255,255,0.2);');

        gsap.utils.toArray('.section-header, .creative-footer').forEach(section => {
            gsap.from(section, {
                scrollTrigger: { trigger: section, start: 'top 85%' },
                y: 30, opacity: 0, duration: 0.8, ease: 'power3.out'
            });
        });

        gsap.from('.cert-item', {
            scrollTrigger: { trigger: '.cert-list', start: 'top 85%' },
            y: 30, opacity: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out'
        });

        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((time) => { lenis.raf(time * 1000); });
        gsap.ticker.lagSmoothing(0, 0);
    });

} else {
    document.addEventListener('DOMContentLoaded', () => {
        renderProjects();
        initWordReveal();
    });
}
