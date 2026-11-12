/* ============================================================
   STARS CONSTELLATION CANVAS (DESKTOP + MOBILE TOUCH SUPPORT)
   ============================================================ */
const canvas = document.getElementById('stars-canvas');
const ctx = canvas.getContext('2d');

let W, H, stars = [], mouse = { x: -9999, y: -9999 };

const isMobile = window.innerWidth <= 768;
const STAR_COUNT = isMobile ? 100 : 180;
const MAX_RADIUS = 1.8;
const SPEED = 0.0035;
const CONNECT_DIST = isMobile ? 85 : 120;
const LINE_OPACITY = 0.08;
const MOUSE_PUSH = isMobile ? 60 : 90;
const DOT_COLOR = '0, 245, 255'; // Cyan constellation

function initStars() {
  W = canvas.width = window.innerWidth;
  H = canvas.height = window.innerHeight;
  stars = [];
  for (let i = 0; i < STAR_COUNT; i++) {
    stars.push({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      r: Math.random() * MAX_RADIUS + 0.4,
      alpha: Math.random(),
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * SPEED + 0.002,
    });
  }
}

function draw() {
  ctx.clearRect(0, 0, W, H);

  for (let i = 0; i < stars.length; i++) {
    const s = stars[i];

    s.phase += s.speed;
    const a = s.alpha * (0.4 + 0.6 * Math.sin(s.phase));

    s.x += s.vx;
    s.y += s.vy;

    // Interaction with mouse / touch
    const dx = s.x - mouse.x;
    const dy = s.y - mouse.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < MOUSE_PUSH) {
      const force = (MOUSE_PUSH - dist) / MOUSE_PUSH;
      s.x += (dx / dist) * force * 1.5;
      s.y += (dy / dist) * force * 1.5;
    }

    if (s.x < 0) s.x = W;
    if (s.x > W) s.x = 0;
    if (s.y < 0) s.y = H;
    if (s.y > H) s.y = 0;

    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${DOT_COLOR}, ${a})`;
    ctx.fill();

    for (let j = i + 1; j < stars.length; j++) {
      const s2 = stars[j];
      const dx2 = s.x - s2.x;
      const dy2 = s.y - s2.y;
      const dist2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);
      if (dist2 < CONNECT_DIST) {
        const lineA = LINE_OPACITY * (1 - dist2 / CONNECT_DIST);
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s2.x, s2.y);
        ctx.strokeStyle = `rgba(${DOT_COLOR}, ${lineA})`;
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }
    }
  }

  requestAnimationFrame(draw);
}

// Throttled resize listener so mobile address bar hides don't constantly wipe stars
let resizeTimeout;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimeout);
  resizeTimeout = setTimeout(() => {
    initStars();
  }, 200);
});

// Mouse and Touch Interaction
window.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});

window.addEventListener('touchmove', (e) => {
  if (e.touches && e.touches.length > 0) {
    mouse.x = e.touches[0].clientX;
    mouse.y = e.touches[0].clientY;
  }
}, { passive: true });

window.addEventListener('touchend', () => {
  mouse.x = -9999;
  mouse.y = -9999;
});

initStars();
draw();


/* ============================================================
   PERFECT NAVBAR CONTROLLER (MOBILE TOGGLE & SCROLL)
   ============================================================ */
const header = document.getElementById('header');
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');
const navIcon = document.getElementById('navIcon');
const navLinks = document.querySelectorAll('.nav-link');

// Sticky Header Blur on Scroll
window.addEventListener('scroll', () => {
  if (window.scrollY > 20) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }
  updateActiveNavLink();
}, { passive: true });

// Mobile Hamburger Toggle
if (navToggle && navMenu) {
  navToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = navMenu.classList.toggle('open');
    if (isOpen) {
      navIcon.classList.remove('ri-menu-3-line');
      navIcon.classList.add('ri-close-line');
    } else {
      navIcon.classList.remove('ri-close-line');
      navIcon.classList.add('ri-menu-3-line');
    }
  });

  // Close mobile nav when clicking any nav link
  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('open');
      if (navIcon) {
        navIcon.classList.remove('ri-close-line');
        navIcon.classList.add('ri-menu-3-line');
      }
    });
  });

  // Close mobile nav when clicking outside
  document.addEventListener('click', (e) => {
    if (!navMenu.contains(e.target) && !navToggle.contains(e.target)) {
      navMenu.classList.remove('open');
      if (navIcon) {
        navIcon.classList.remove('ri-close-line');
        navIcon.classList.add('ri-menu-3-line');
      }
    }
  });
}

// Active Nav Link ScrollSpy
const sections = document.querySelectorAll('section[id]');
function updateActiveNavLink() {
  const scrollPos = window.scrollY + 100;

  sections.forEach((sec) => {
    const top = sec.offsetTop;
    const height = sec.offsetHeight;
    const id = sec.getAttribute('id');

    if (scrollPos >= top && scrollPos < top + height) {
      navLinks.forEach((link) => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${id}`) {
          link.classList.add('active');
        }
      });
    }
  });
}


/* ============================================================
   FLIP CARDS TOUCH / CLICK CONTROLLER FOR MOBILE SCREENS
   ============================================================ */
const flipCards = document.querySelectorAll('.flip-card');

flipCards.forEach((card) => {
  card.addEventListener('click', (e) => {
    // If the click is on an actual link (e.g. "Live Site"), don't flip
    if (e.target.closest('a')) {
      return;
    }

    // On touch devices / screens, toggle flip state
    const isFlipped = card.classList.contains('is-flipped');
    // Optionally close any other flipped cards
    flipCards.forEach(c => {
      if (c !== card) c.classList.remove('is-flipped');
    });
    card.classList.toggle('is-flipped', !isFlipped);
  });
});


/* ============================================================
   SKILLS / TOOLS TAB TOGGLE
   ============================================================ */
function showTab(tab, btn) {
  document.querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  
  const skillsGrid = document.getElementById('skills-grid');
  const toolsGrid = document.getElementById('tools-grid');

  if (tab === 'skills') {
    skillsGrid.style.display = 'grid';
    toolsGrid.style.display = 'none';
  } else {
    skillsGrid.style.display = 'none';
    toolsGrid.style.display = 'grid';
  }
}


/* ============================================================
   INTERSECTION OBSERVER SCROLL REVEAL ANIMATIONS
   ============================================================ */
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('reveal');
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.about-left, .about-right, .role-pill, .about-desc, .about-btns, .about-heading .word')
  .forEach(el => observer.observe(el));

const cardObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.flip-card').forEach(card => {
  cardObserver.observe(card);
});
