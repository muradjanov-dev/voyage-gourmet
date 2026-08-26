/**
 * Voyage Gourmet - Sayohat & Mayda Harakatlar Canvas Fon Animatsiyasi
 * Mayda suzuvchi organik zarrachalar, binafsha-qaymoq nur chaqnashlari
 */

(function () {
  const canvas = document.createElement('canvas');
  canvas.id = 'voyage-bg-canvas';
  canvas.style.position = 'absolute';
  canvas.style.top = '0';
  canvas.style.left = '0';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.pointerEvents = 'none';

  const container = document.getElementById('bg-canvas-container');
  if (container) {
    container.appendChild(canvas);
  } else {
    document.body.prepend(canvas);
  }

  const ctx = canvas.getContext('2d');
  let width, height;
  let particles = [];
  let mouse = { x: null, y: null, targetX: null, targetY: null };

  // Responsive o'lcham
  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    initParticles();
  }

  // Zarrachalar soni va ranglari (Luxury Emerald & Royal Gold)
  const PARTICLE_COUNT = Math.min(Math.floor(window.innerWidth / 28), 45);
  const COLORS = [
    'rgba(16, 185, 129, 0.28)',  // Emerald Green
    'rgba(212, 175, 55, 0.25)',  // Royal Gold Stardust
    'rgba(245, 158, 11, 0.22)',  // Golden Amber
    'rgba(52, 211, 153, 0.20)',  // Mint Emerald
    'rgba(241, 236, 224, 0.35)'  // Champagne Cream
  ];

  class Particle {
    constructor() {
      this.reset(true);
    }

    reset(initial = false) {
      this.x = Math.random() * width;
      this.y = initial ? Math.random() * height : height + 10;
      this.radius = Math.random() * 2.8 + 1.2;
      this.speedY = -(Math.random() * 0.45 + 0.15); // Sekin yuqoriga suzish
      this.speedX = (Math.random() - 0.5) * 0.3;
      this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
      this.opacity = Math.random() * 0.6 + 0.2;
      this.pulseSpeed = Math.random() * 0.02 + 0.008;
      this.pulseVal = Math.random() * Math.PI;
      this.type = Math.random() > 0.8 ? 'sparkle' : 'orb';
    }

    update() {
      this.y += this.speedY;
      this.x += this.speedX;
      this.pulseVal += this.pulseSpeed;

      // Mouse ta'siri (mayin qochish)
      if (mouse.x !== null) {
        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          const force = (120 - dist) / 120;
          this.x += (dx / dist) * force * 1.2;
          this.y += (dy / dist) * force * 1.2;
        }
      }

      if (this.y < -20 || this.x < -20 || this.x > width + 20) {
        this.reset(false);
      }
    }

    draw() {
      ctx.save();
      const currentOpacity = this.opacity * (0.7 + Math.sin(this.pulseVal) * 0.3);
      ctx.globalAlpha = Math.max(0.1, Math.min(1, currentOpacity));

      if (this.type === 'sparkle') {
        // Mayda yulduzcha/yorqin nuqta
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius * 0.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = this.color;
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(this.x - this.radius * 2, this.y);
        ctx.lineTo(this.x + this.radius * 2, this.y);
        ctx.moveTo(this.x, this.y - this.radius * 2);
        ctx.lineTo(this.x, this.y + this.radius * 2);
        ctx.stroke();
      } else {
        // Mayin dumaloq pufakcha
        const grad = ctx.createRadialGradient(
          this.x, this.y, 0,
          this.x, this.y, this.radius * 2
        );
        grad.addColorStop(0, this.color);
        grad.addColorStop(1, 'transparent');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius * 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function initParticles() {
    particles = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push(new Particle());
    }
  }

  // Animatsiya tsikli
  function animate() {
    ctx.clearRect(0, 0, width, height);

    // Zarrachalarni o'zaro bog'lovchi juda nozik sayohat yo'llari
    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();

      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 85) {
          ctx.save();
          ctx.strokeStyle = 'rgba(108, 92, 231, 0.05)';
          ctx.lineWidth = (85 - dist) / 85 * 0.8;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    requestAnimationFrame(animate);
  }

  window.addEventListener('resize', resize);
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  window.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
  });

  // Ishga tushirish
  resize();
  animate();
})();
