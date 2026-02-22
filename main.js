/* =====================================================
   KINETIC BLUEPRINT — main.js
   ===================================================== */

/* ---- THREE.JS CDN LOAD ---- */
(function loadThree() {
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
    s.onload = initThreeScene;
    document.head.appendChild(s);
})();

/* ---- LOADER ---- */
function runLoader() {
    const fill = document.getElementById('loaderFill');
    const loader = document.getElementById('loader');
    let pct = 0;
    const iv = setInterval(() => {
        pct += Math.random() * 8 + 2;
        if (pct >= 100) { pct = 100; clearInterval(iv); }
        fill.style.width = pct + '%';
        if (pct === 100) {
            setTimeout(() => {
                loader.classList.add('hidden');
                setTimeout(() => loader.remove(), 700);
                startTerminalTypewriter();
            }, 400);
        }
    }, 60);
}
runLoader();

/* ---- CURSOR GLOW ---- */
const cursorGlow = document.getElementById('cursorGlow');
document.addEventListener('mousemove', (e) => {
    cursorGlow.style.left = e.clientX + 'px';
    cursorGlow.style.top = e.clientY + 'px';
});

/* ---- HERO BADGE PARALLAX ---- */
document.addEventListener('mousemove', (e) => {
    const heroSection = document.getElementById('identity');
    const rect = heroSection.getBoundingClientRect();
    const inHero = (e.clientY >= rect.top && e.clientY <= rect.bottom);
    if (inHero) {
        // Subtle parallax on the badge
        const badge = document.getElementById('idBadge');
        if (badge) {
            const cx = (e.clientX / window.innerWidth - 0.5) * 14;
            const cy = (e.clientY / window.innerHeight - 0.5) * -10;
            badge.style.transform = `translateY(-8px) rotate3d(${cy / 10},${cx / 10},0,${Math.sqrt(cx * cx + cy * cy) * 0.3}deg)`;
        }
    }
});

/* ---- NAVBAR ACTIVE SECTION ---- */
const sections = document.querySelectorAll('.section');
const navLinks = document.querySelectorAll('.nav-link');

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach(l => l.classList.remove('active'));
            const active = document.querySelector(`.nav-link[data-section="${id}"]`);
            if (active) active.classList.add('active');
        }
    });
}, { threshold: 0.35 });
sections.forEach(s => observer.observe(s));

/* ---- EXPERIENCE DRAWER ---- */
window.toggleExpBlock = function (idx) {
    const block = document.querySelector(`.exp-block[data-index="${idx}"]`);
    const isOpen = block.classList.contains('open');
    // Close all
    document.querySelectorAll('.exp-block').forEach(b => b.classList.remove('open'));
    if (!isOpen) block.classList.add('open');
};

/* ---- PROJECTS CAROUSEL ---- */
const carousel = document.getElementById('projectsCarousel');
window.slideCarousel = function (dir) {
    carousel.scrollBy({ left: dir * 360, behavior: 'smooth' });
};

/* ---- SCROLL REVEAL ---- */
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = entry.target.style.transform.replace('translateY(30px)', 'translateY(0)');
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.1 });

document.querySelectorAll('.float-card, .section-header, .cta-btn').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = (el.style.transform || '') + ' translateY(30px)';
    el.style.transition = 'opacity 0.7s ease, transform 0.7s ease';
    revealObserver.observe(el);
});

/* ---- TERMINAL TYPEWRITER ---- */
function startTerminalTypewriter() {
    const el = document.getElementById('termText');
    const messages = [
        'secure_sdlc --active',
        'vault_secrets --managed ✓',
        'prod_incidents --handled (P1/P2)',
        'automation --reduced_ops 70%+',
        'responsible_disclosure --DoE_hof ✓',
        'ai_guardrails --evaluation_pipeline',
        'ready. systems operational.',
    ];
    let mi = 0, ci = 0;
    let typing = true;
    function tick() {
        const msg = messages[mi];
        if (typing) {
            if (ci < msg.length) { el.textContent = msg.slice(0, ++ci); }
            else { typing = false; setTimeout(tick, 1800); return; }
        } else {
            if (ci > 0) { el.textContent = msg.slice(0, --ci); }
            else {
                typing = true;
                mi = (mi + 1) % messages.length;
                setTimeout(tick, 400);
                return;
            }
        }
        setTimeout(tick, typing ? 55 : 25);
    }
    setTimeout(tick, 800);
}

/* ---- THREE.JS ANIMATED BACKGROUND ---- */
function initThreeScene() {
    const canvas = document.getElementById('bg-canvas');
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 0, 50);

    // ---- Moving grid ----
    const gridGeo = new THREE.BufferGeometry();
    const gridLines = [];
    const gridSize = 100, spacing = 8;
    for (let x = -gridSize; x <= gridSize; x += spacing) {
        gridLines.push(x, -gridSize, -30, x, gridSize, -30);
    }
    for (let y = -gridSize; y <= gridSize; y += spacing) {
        gridLines.push(-gridSize, y, -30, gridSize, y, -30);
    }
    gridGeo.setAttribute('position', new THREE.Float32BufferAttribute(gridLines, 3));
    const gridMat = new THREE.LineBasicMaterial({ color: 0x1e90ff, transparent: true, opacity: 0.04 });
    const gridMesh = new THREE.LineSegments(gridGeo, gridMat);
    scene.add(gridMesh);

    // ---- Floating particles ----
    const particleCount = 180;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(particleCount * 3);
    const pVel = [];
    const pColors = new Float32Array(particleCount * 3);
    const colorPalette = [
        [0.12, 0.56, 1.0],   // blue
        [0.0, 1.0, 0.61],    // green
        [1.0, 0.24, 0.37],   // red
    ];
    for (let i = 0; i < particleCount; i++) {
        pPos[i * 3] = (Math.random() - 0.5) * 160;
        pPos[i * 3 + 1] = (Math.random() - 0.5) * 120;
        pPos[i * 3 + 2] = (Math.random() - 0.5) * 60 - 20;
        pVel.push({
            x: (Math.random() - 0.5) * 0.04,
            y: (Math.random() - 0.5) * 0.04,
            z: 0
        });
        const c = colorPalette[Math.floor(Math.random() * colorPalette.length)];
        pColors[i * 3] = c[0];
        pColors[i * 3 + 1] = c[1];
        pColors[i * 3 + 2] = c[2];
    }
    pGeo.setAttribute('position', new THREE.Float32BufferAttribute(pPos, 3));
    pGeo.setAttribute('color', new THREE.Float32BufferAttribute(pColors, 3));
    const pMat = new THREE.PointsMaterial({
        size: 0.6, vertexColors: true, transparent: true, opacity: 0.7,
        sizeAttenuation: true,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // ---- Connection lines between close particles ----
    const lineGeo = new THREE.BufferGeometry();
    const linePositions = new Float32Array(particleCount * particleCount * 6);
    const lineMat = new THREE.LineBasicMaterial({
        color: 0x1e90ff, transparent: true, opacity: 0.08
    });
    const lines = new THREE.LineSegments(lineGeo, lineMat);
    scene.add(lines);

    // ---- Mouse parallax ----
    let mouse = { x: 0, y: 0 };
    document.addEventListener('mousemove', e => {
        mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
        mouse.y = -(e.clientY / window.innerHeight - 0.5) * 2;
    });

    // ---- Resize ----
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // ---- Animate ----
    const pos = pGeo.attributes.position.array;
    let frame = 0;

    function animate() {
        requestAnimationFrame(animate);
        frame++;

        // Move particles
        for (let i = 0; i < particleCount; i++) {
            pos[i * 3] += pVel[i].x;
            pos[i * 3 + 1] += pVel[i].y;
            if (Math.abs(pos[i * 3]) > 80) pVel[i].x *= -1;
            if (Math.abs(pos[i * 3 + 1]) > 60) pVel[i].y *= -1;
        }
        pGeo.attributes.position.needsUpdate = true;

        // Connection lines (only every 3rd frame for performance)
        if (frame % 3 === 0) {
            let li = 0;
            const threshold = 22;
            for (let a = 0; a < particleCount; a++) {
                for (let b = a + 1; b < particleCount; b++) {
                    const dx = pos[a * 3] - pos[b * 3];
                    const dy = pos[a * 3 + 1] - pos[b * 3 + 1];
                    if (Math.sqrt(dx * dx + dy * dy) < threshold) {
                        linePositions[li++] = pos[a * 3];
                        linePositions[li++] = pos[a * 3 + 1];
                        linePositions[li++] = pos[a * 3 + 2];
                        linePositions[li++] = pos[b * 3];
                        linePositions[li++] = pos[b * 3 + 1];
                        linePositions[li++] = pos[b * 3 + 2];
                    }
                }
            }
            lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions.slice(0, li), 3));
            lineGeo.setDrawRange(0, li / 3);
        }

        // Camera mouse parallax
        camera.position.x += (mouse.x * 4 - camera.position.x) * 0.02;
        camera.position.y += (mouse.y * 3 - camera.position.y) * 0.02;

        // Slow grid rotation
        gridMesh.rotation.z += 0.00015;

        renderer.render(scene, camera);
    }
    animate();
}

/* ---- SKILL CUBE 3D TILT ON HOVER ---- */
document.querySelectorAll('.skill-cube').forEach(cube => {
    cube.addEventListener('mousemove', (e) => {
        const rect = cube.getBoundingClientRect();
        const cx = (e.clientX - rect.left) / rect.width - 0.5;
        const cy = (e.clientY - rect.top) / rect.height - 0.5;
        cube.style.transform = `translate(var(--tx,0), var(--ty,0)) translateY(-12px) scale(1.08) rotate3d(${-cy * 2},${cx * 2},0,14deg)`;
    });
    cube.addEventListener('mouseleave', () => {
        cube.style.transform = '';
    });
});

/* ---- FLOAT CARD 3D TILT ---- */
document.querySelectorAll('.project-tablet, .award-ring, .diploma, .gear-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const cx = (e.clientX - rect.left) / rect.width - 0.5;
        const cy = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `translateY(-16px) rotate3d(${-cy * 2},${cx * 2},0,10deg)`;
    });
    card.addEventListener('mouseleave', () => {
        card.style.transform = '';
    });
});

/* ---- ANCHOR SMOOTH SCROLL ---- */
document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
        e.preventDefault();
        const target = document.querySelector(a.getAttribute('href'));
        if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
});
