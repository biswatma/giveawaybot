/* ═══════════════════════════════════════════════
   Eligible Participants Data
   (Commented + Followed the page)
   ═══════════════════════════════════════════════ */
let PARTICIPANTS = [];

// Load from JSON, then initialize everything
fetch('eligible_participants.json')
    .then(r => r.json())
    .then(data => {
        PARTICIPANTS = data.map(p => p.username);
        
        // Update stats
        document.getElementById('unique-entries').textContent = PARTICIPANTS.length;
        document.getElementById('wheel-subtitle').textContent = 
            `${PARTICIPANTS.length} eligible participants (commented + followed) • Each gets one chance!`;

        // Build participants grid
        const grid = document.getElementById('participants-grid');
        PARTICIPANTS.forEach((name) => {
            const chip = document.createElement('div');
            chip.className = 'participant-chip';
            chip.id = `participant-${name}`;
            chip.textContent = `@${name}`;
            grid.appendChild(chip);
        });

        // Draw wheel
        drawWheel(0);
    })
    .catch(err => {
        console.error('Failed to load participants:', err);
    });

/* ═══════════════════════════════════════════════
   Wheel Drawing (Canvas 2D) — IMPROVED
   ═══════════════════════════════════════════════ */
const wheelCanvas = document.getElementById('wheel-canvas');
const wheelCtx = wheelCanvas.getContext('2d');

// Responsive wheel size
function getWheelSize() {
    return Math.min(window.innerWidth - 60, 520);
}
let WHEEL_SIZE = getWheelSize();
wheelCanvas.width = WHEEL_SIZE;
wheelCanvas.height = WHEEL_SIZE;
wheelCanvas.style.width = WHEEL_SIZE + 'px';
wheelCanvas.style.height = WHEEL_SIZE + 'px';

window.addEventListener('resize', () => {
    WHEEL_SIZE = getWheelSize();
    wheelCanvas.width = WHEEL_SIZE;
    wheelCanvas.height = WHEEL_SIZE;
    wheelCanvas.style.width = WHEEL_SIZE + 'px';
    wheelCanvas.style.height = WHEEL_SIZE + 'px';
    drawWheel(currentRotation);
});

// Premium color palette for wheel segments — deeper, richer colors
const WHEEL_COLORS = [
    '#FF6B6B', '#C44D58', '#F7C948', '#FFB347', '#FF6B35',
    '#A855F7', '#7C3AED', '#6366F1', '#4F46E5', '#3B82F6',
    '#0EA5E9', '#06B6D4', '#14B8A6', '#10B981', '#22C55E',
    '#84CC16', '#EAB308', '#F59E0B', '#EC4899', '#D946EF',
    '#8B5CF6', '#2563EB', '#0891B2', '#059669', '#D97706'
];

let currentRotation = 0;
let isSpinning = false;

function drawWheel(rotation = 0) {
    const ctx = wheelCtx;
    const cx = WHEEL_SIZE / 2;
    const cy = WHEEL_SIZE / 2;
    const radius = WHEEL_SIZE / 2 - 10;
    const numSegments = PARTICIPANTS.length;
    if (numSegments === 0) return;
    const segmentAngle = (2 * Math.PI) / numSegments;

    ctx.clearRect(0, 0, WHEEL_SIZE, WHEEL_SIZE);

    // Background circle with subtle gradient
    const bgGrad = ctx.createRadialGradient(cx, cy, radius * 0.1, cx, cy, radius);
    bgGrad.addColorStop(0, 'rgba(30, 30, 50, 1)');
    bgGrad.addColorStop(1, 'rgba(10, 10, 20, 1)');
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
    ctx.fillStyle = bgGrad;
    ctx.fill();

    // Draw segments
    for (let i = 0; i < numSegments; i++) {
        const startAngle = rotation + i * segmentAngle;
        const endAngle = startAngle + segmentAngle;
        const colorIdx = i % WHEEL_COLORS.length;

        // Segment fill with alternating brightness
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, radius, startAngle, endAngle);
        ctx.closePath();

        const baseColor = WHEEL_COLORS[colorIdx];
        ctx.fillStyle = i % 2 === 0 ? baseColor : adjustColor(baseColor, -25);
        ctx.fill();

        // Subtle segment border
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.lineWidth = 0.8;
        ctx.stroke();

        // Username text with better readability
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(startAngle + segmentAngle / 2);
        ctx.textAlign = 'right';
        
        // Text shadow for readability
        const fontSize = Math.max(7, Math.min(10, 700 / numSegments));
        ctx.font = `600 ${fontSize}px 'Outfit', sans-serif`;
        
        // Dark text shadow
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillText(truncateName(PARTICIPANTS[i], 13), radius - 14, 1.5);
        ctx.fillText(truncateName(PARTICIPANTS[i], 13), radius - 14, 0.5);
        
        // White text on top
        ctx.fillStyle = '#fff';
        ctx.fillText(truncateName(PARTICIPANTS[i], 13), radius - 15, 1);
        
        ctx.restore();
    }

    // Outer ring — premium metallic effect
    const outerRingWidth = 6;
    const outerGrad = ctx.createLinearGradient(0, 0, WHEEL_SIZE, WHEEL_SIZE);
    outerGrad.addColorStop(0, '#f7c948');
    outerGrad.addColorStop(0.3, '#ffdf80');
    outerGrad.addColorStop(0.5, '#f7c948');
    outerGrad.addColorStop(0.7, '#c9a030');
    outerGrad.addColorStop(1, '#f7c948');
    
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 1, 0, 2 * Math.PI);
    ctx.strokeStyle = outerGrad;
    ctx.lineWidth = outerRingWidth;
    ctx.stroke();

    // Inner decorative ring
    ctx.beginPath();
    ctx.arc(cx, cy, radius - 1, 0, 2 * Math.PI);
    ctx.strokeStyle = 'rgba(247, 201, 72, 0.15)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Tick marks on outer ring
    for (let i = 0; i < numSegments; i++) {
        const angle = rotation + i * segmentAngle;
        ctx.beginPath();
        ctx.moveTo(
            cx + Math.cos(angle) * (radius - 2),
            cy + Math.sin(angle) * (radius - 2)
        );
        ctx.lineTo(
            cx + Math.cos(angle) * (radius + 3),
            cy + Math.sin(angle) * (radius + 3)
        );
        ctx.strokeStyle = 'rgba(0,0,0,0.3)';
        ctx.lineWidth = 1;
        ctx.stroke();
    }

    // Center hub — premium gradient
    const hubRadius = 36;
    const hubGrad = ctx.createRadialGradient(cx - 5, cy - 5, 0, cx, cy, hubRadius);
    hubGrad.addColorStop(0, '#ffe082');
    hubGrad.addColorStop(0.4, '#f7c948');
    hubGrad.addColorStop(0.8, '#e6a817');
    hubGrad.addColorStop(1, '#c9911a');
    
    ctx.beginPath();
    ctx.arc(cx, cy, hubRadius, 0, 2 * Math.PI);
    ctx.fillStyle = hubGrad;
    ctx.fill();

    // Hub border
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Hub inner circle
    ctx.beginPath();
    ctx.arc(cx, cy, hubRadius - 4, 0, 2 * Math.PI);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.15)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Center text
    ctx.fillStyle = '#1a1a1a';
    ctx.font = "800 15px 'Outfit', sans-serif";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SPIN', cx, cy - 5);
    ctx.font = "600 9px 'Outfit', sans-serif";
    ctx.fillStyle = '#3a3a3a';
    ctx.fillText('TO WIN', cx, cy + 9);

    // Subtle outer glow ring
    ctx.beginPath();
    ctx.arc(cx, cy, radius + outerRingWidth + 2, 0, 2 * Math.PI);
    ctx.strokeStyle = 'rgba(247, 201, 72, 0.08)';
    ctx.lineWidth = 8;
    ctx.stroke();
}

function truncateName(name, maxLen) {
    return name.length > maxLen ? name.substring(0, maxLen - 1) + '…' : name;
}

function adjustColor(hex, amount) {
    const r = Math.max(0, Math.min(255, parseInt(hex.slice(1, 3), 16) + amount));
    const g = Math.max(0, Math.min(255, parseInt(hex.slice(3, 5), 16) + amount));
    const b = Math.max(0, Math.min(255, parseInt(hex.slice(5, 7), 16) + amount));
    return `rgb(${r},${g},${b})`;
}

// Initial draw will happen after fetch completes

/* ═══════════════════════════════════════════════
   Spin Logic with Better Easing
   ═══════════════════════════════════════════════ */
function spinWheel() {
    if (isSpinning) return;
    isSpinning = true;

    const btn = document.getElementById('spin-btn');
    btn.disabled = true;
    btn.querySelector('.btn-text').textContent = '🎰 SPINNING...';

    // Hide previous winner
    document.getElementById('winner-display').classList.add('hidden');
    document.querySelectorAll('.participant-chip.winner-highlight').forEach(c => {
        c.classList.remove('winner-highlight');
    });

    // Random winner
    const winnerIndex = Math.floor(Math.random() * PARTICIPANTS.length);
    const segmentAngle = (2 * Math.PI) / PARTICIPANTS.length;
    
    // Calculate target rotation
    const targetSegmentCenter = winnerIndex * segmentAngle + segmentAngle / 2;
    const pointerAngle = -Math.PI / 2;
    const baseRotation = pointerAngle - targetSegmentCenter;
    const fullSpins = (10 + Math.random() * 6) * 2 * Math.PI; // 10-16 full spins
    const targetRotation = currentRotation + fullSpins + (baseRotation - currentRotation % (2 * Math.PI));

    const startRotation = currentRotation;
    const totalRotation = targetRotation - startRotation;
    const duration = 7000 + Math.random() * 2000; // 7-9 seconds
    const startTime = performance.now();

    const pointer = document.getElementById('wheel-pointer');

    // Custom easing — slow start, fast middle, very slow end
    function easeOutQuint(t) {
        return 1 - Math.pow(1 - t, 5);
    }

    function animate(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easedProgress = easeOutQuint(progress);

        currentRotation = startRotation + totalRotation * easedProgress;
        drawWheel(currentRotation);

        // Pointer wobble during spin
        if (progress < 0.85) {
            const speed = 1 - progress;
            const wobble = Math.sin(currentRotation * PARTICIPANTS.length * 0.5) * 4 * speed;
            pointer.style.transform = `translateX(-50%) rotate(${wobble}deg)`;
        } else {
            pointer.style.transform = 'translateX(-50%)';
        }

        if (progress < 1) {
            requestAnimationFrame(animate);
        } else {
            // Spin complete!
            isSpinning = false;
            btn.disabled = false;
            btn.querySelector('.btn-text').textContent = '🎰 SPIN AGAIN';
            announceWinner(PARTICIPANTS[winnerIndex]);
        }
    }

    requestAnimationFrame(animate);
}

// Expose to global scope for onclick
window.spinWheel = spinWheel;

function announceWinner(winner) {
    const display = document.getElementById('winner-display');
    const nameEl = document.getElementById('winner-name');
    const linkEl = document.getElementById('winner-profile-link');

    nameEl.textContent = `@${winner}`;
    linkEl.href = `https://www.instagram.com/${winner}`;
    display.classList.remove('hidden');

    // Highlight in participants grid
    const chip = document.getElementById(`participant-${winner}`);
    if (chip) {
        chip.classList.add('winner-highlight');
    }

    // Fire confetti
    launchConfetti();

    // Scroll to winner
    setTimeout(() => {
        display.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 300);
}

/* ═══════════════════════════════════════════════
   Confetti System — Enhanced
   ═══════════════════════════════════════════════ */
function launchConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    canvas.style.display = 'block';
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const ctx = canvas.getContext('2d');

    const colors = ['#f7c948', '#ff6b35', '#e63946', '#a855f7', '#6366f1', '#3b82f6', '#10b981', '#ec4899', '#fff'];
    const confetti = [];

    // Burst from multiple points
    const origins = [
        { x: canvas.width * 0.25, y: canvas.height * 0.3 },
        { x: canvas.width * 0.5,  y: canvas.height * 0.2 },
        { x: canvas.width * 0.75, y: canvas.height * 0.3 },
    ];

    for (let i = 0; i < 250; i++) {
        const origin = origins[i % origins.length];
        confetti.push({
            x: origin.x + (Math.random() - 0.5) * 100,
            y: origin.y + (Math.random() - 0.5) * 50,
            w: Math.random() * 12 + 4,
            h: Math.random() * 7 + 3,
            color: colors[Math.floor(Math.random() * colors.length)],
            speedY: Math.random() * 3 + 1.5,
            speedX: (Math.random() - 0.5) * 3,
            angle: Math.random() * 360,
            spin: (Math.random() - 0.5) * 10,
            opacity: 1,
            gravity: 0.03 + Math.random() * 0.02,
        });
    }

    let frame = 0;
    const maxFrames = 350;

    function animateConfetti() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        frame++;

        confetti.forEach(c => {
            c.speedY += c.gravity;
            c.y += c.speedY;
            c.x += c.speedX;
            c.angle += c.spin;
            c.speedX *= 0.99;
            
            if (frame > maxFrames - 80) {
                c.opacity = Math.max(0, c.opacity - 0.012);
            }

            ctx.save();
            ctx.translate(c.x, c.y);
            ctx.rotate((c.angle * Math.PI) / 180);
            ctx.globalAlpha = c.opacity;
            ctx.fillStyle = c.color;
            
            // Mix shapes: rectangles, circles
            if (c.w > 10) {
                ctx.beginPath();
                ctx.arc(0, 0, c.h / 2, 0, Math.PI * 2);
                ctx.fill();
            } else {
                ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
            }
            ctx.restore();
        });

        if (frame < maxFrames) {
            requestAnimationFrame(animateConfetti);
        } else {
            canvas.style.display = 'none';
        }
    }

    animateConfetti();
}

/* ═══════════════════════════════════════════════
   Particle Background — Refined
   ═══════════════════════════════════════════════ */
(function initParticles() {
    const canvas = document.getElementById('particles-bg');
    const ctx = canvas.getContext('2d');
    let w, h;

    function resize() {
        w = canvas.width = window.innerWidth;
        h = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    const particles = [];
    const numParticles = 50;

    for (let i = 0; i < numParticles; i++) {
        particles.push({
            x: Math.random() * w,
            y: Math.random() * h,
            vx: (Math.random() - 0.5) * 0.2,
            vy: (Math.random() - 0.5) * 0.2,
            radius: Math.random() * 1.5 + 0.3,
            opacity: Math.random() * 0.2 + 0.05,
            pulse: Math.random() * Math.PI * 2,
        });
    }

    function animateParticles() {
        ctx.clearRect(0, 0, w, h);

        particles.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.pulse += 0.01;
            if (p.x < 0) p.x = w;
            if (p.x > w) p.x = 0;
            if (p.y < 0) p.y = h;
            if (p.y > h) p.y = 0;

            const dynamicOpacity = p.opacity + Math.sin(p.pulse) * 0.05;

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(247, 201, 72, ${dynamicOpacity})`;
            ctx.fill();
        });

        // Subtle connecting lines
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 100) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(247, 201, 72, ${0.02 * (1 - dist / 100)})`;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
        }

        requestAnimationFrame(animateParticles);
    }

    animateParticles();
})();

/* ═══════════════════════════════════════════════
   3D Three.js Glow Ring around Wheel
   (Positioned as overlay, doesn't affect layout)
   ═══════════════════════════════════════════════ */
(function init3DOverlay() {
    if (typeof THREE === 'undefined') return;

    const container = document.getElementById('wheel-container');

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(WHEEL_SIZE + 40, WHEEL_SIZE + 40);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.position = 'absolute';
    renderer.domElement.style.top = '-20px';
    renderer.domElement.style.left = '-20px';
    renderer.domElement.style.pointerEvents = 'none';
    renderer.domElement.style.zIndex = '5';
    renderer.domElement.id = 'three-overlay';
    container.appendChild(renderer.domElement);

    // Golden particles orbiting the wheel
    const particleCount = 60;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
        const angle = (i / particleCount) * Math.PI * 2;
        const radius = 2.5 + (Math.random() - 0.5) * 0.3;
        positions[i * 3] = Math.cos(angle) * radius;
        positions[i * 3 + 1] = Math.sin(angle) * radius;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
        color: 0xf7c948,
        size: 0.04,
        transparent: true,
        opacity: 0.5,
        blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    // Resize handler
    function resizeOverlay() {
        const newSize = getWheelSize();
        renderer.setSize(newSize + 40, newSize + 40);
    }
    window.addEventListener('resize', resizeOverlay);

    function animate3D() {
        requestAnimationFrame(animate3D);
        points.rotation.z += 0.003;

        const pos = geometry.attributes.position.array;
        for (let i = 0; i < particleCount; i++) {
            pos[i * 3 + 2] = Math.sin(Date.now() * 0.001 + i * 0.5) * 0.2;
        }
        geometry.attributes.position.needsUpdate = true;

        renderer.render(scene, camera);
    }

    animate3D();
})();
