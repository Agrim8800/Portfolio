/* ============================================================
   THE SILENT MACHINE — Main Controller
   Portfolio of Agrim Jain (BTech CSE, KIET)
   ============================================================ */

/* ── Content Object (single source: script.js) ─────────────────────── */
var content = window.content;


/* ── Globals ────────────────────────────────────────────── */
let lenis;
let cursorDot, cursorRing, cursorText;
let mouseX = 0, mouseY = 0;
let ringX = 0, ringY = 0;
let cursorRafId = null;
let previewRafId = null;

// Better mobile detection: require fine hover pointer AND desktop width
function computeIsMobile() {
  var hasFineHover = window.matchMedia &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  return !hasFineHover || window.innerWidth < 768;
}
let isMobile = computeIsMobile();
const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;


/* ── Initialization Bootstrap ───────────────────────────── */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}

function bootstrap() {
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
  }
  renderDynamicContent();
  initProjectDetailControls();
  initPreloader();
}


/* ── Render Dynamic Content from `content` Object ───────── */
function renderDynamicContent() {
  // 0. Navigation links (desktop + mobile)
  var navLinks = document.getElementById('nav-links');
  var mobileMenuNav = document.getElementById('mobile-menu-nav');
  if (content.nav && content.nav.length) {
    var desktopHtml = '';
    var mobileHtml = '';
    content.nav.forEach(function (item) {
      desktopHtml += '<a href="' + item.href + '" class="nav__link">' + item.label + '</a>';
      mobileHtml += '<a href="' + item.href + '" class="mobile-menu__link">' + item.label + '</a>';
    });
    if (navLinks) navLinks.innerHTML = desktopHtml;
    if (mobileMenuNav) mobileMenuNav.innerHTML = mobileHtml;
  }

  // 0b. Mobile menu email
  var mobileEmail = document.querySelector('.mobile-menu__email');
  if (mobileEmail && content.meta) mobileEmail.textContent = content.meta.email;

  // 1. About section word spans & meta stats
  const aboutText = document.querySelector('.about__text');
  if (aboutText && content.about && content.about.text) {
    const words = content.about.text.trim().split(/\s+/);
    aboutText.innerHTML = words
      .map(w => '<span class="word">' + w + '</span>')
      .join(' ');
  }
  const aboutMeta = document.getElementById('about-meta');
  if (aboutMeta && content.about && Array.isArray(content.about.stats)) {
    aboutMeta.innerHTML = content.about.stats.map(function (st) {
      return (
        '<div class="about__meta-item">' +
          '<span class="about__meta-label">' + st.label + '</span>' +
          '<span class="about__meta-value">' + st.value + '</span>' +
        '</div>'
      );
    }).join('');
  }

  // 2. Work / Projects items
  const workList = document.querySelector('.work__list');
  if (workList && content.projects && content.projects.length) {
    workList.innerHTML = '';
    content.projects.forEach((project, i) => {
      const num = String(i + 1).padStart(2, '0');
      const item = document.createElement('div');
      item.className = 'work__item';
      item.dataset.project = project.id;
      item.setAttribute('role', 'listitem');
      item.innerHTML =
        '<div class="work__item-link">' +
          '<span class="work__item-number">' + num + '</span>' +
          '<div class="work__item-heading">' +
            '<h2 class="work__item-title">' + project.title + '</h2>' +
            (project.stage ? '<span class="work__item-stage">' + project.stage + '</span>' : '') +
          '</div>' +
          '<div class="work__item-meta">' +
            '<div>' + project.subtitle + '</div>' +
            '<div>' + project.year + '</div>' +
          '</div>' +
          '<span class="work__item-arrow">↗</span>' +
        '</div>';
      workList.appendChild(item);
    });
  }

  // 2b. Deep Case-Study Narratives (data-driven from content.projects[].caseStudy)
  var studiesWrap = document.getElementById('work-studies');
  if (studiesWrap && content.projects && content.projects.length) {
    studiesWrap.innerHTML = '';
    content.projects.forEach(function (project) {
      if (!Array.isArray(project.caseStudy) || !project.caseStudy.length) return;
      var total = String(project.caseStudy.length).padStart(2, '0');
      var stepsHtml = project.caseStudy.map(function (st, idx) {
        return (
          '<article class="case-study__step' + ((idx === 0 || reducedMotion) ? ' is-active' : '') + '" data-step="' + idx + '">' +
            '<div class="case-study__step-meta">' +
              '<span>' + (st.step || String(idx + 1).padStart(2, '0')) + ' // ' + st.label + '</span>' +
              '<span>' + project.title.toUpperCase() + '</span>' +
            '</div>' +
            '<h3 class="case-study__step-title">' + st.title + '</h3>' +
            '<p class="case-study__step-body">' + st.body + '</p>' +
            (st.metric ? '<span class="case-study__step-metric">' + st.metric + '</span>' : '') +
          '</article>'
        );
      }).join('');

      var limitsHtml = Array.isArray(project.knownLimits) && project.knownLimits.length
        ? '<details class="case-study__limits">' +
            '<summary class="case-study__limits-summary">Known limits <span>(' + project.knownLimits.length + ')</span></summary>' +
            '<ul class="case-study__limits-list">' +
              project.knownLimits.map(function (lim) { return '<li>' + lim + '</li>'; }).join('') +
            '</ul>' +
          '</details>'
        : '';

      var firstStep = project.caseStudy[0];
      var mediaHtml = '';
      if (project.image) {
        mediaHtml =
          '<picture>' +
            (project.imageSrcset || project.imageWebp
              ? '<source type="image/webp" srcset="' + (project.imageSrcset || project.imageWebp) + '" sizes="(max-width: 900px) 90vw, 48vw">'
              : '') +
            '<img class="case-study__stage-img" src="' + project.image + '" alt="' + project.title + ' — ' + project.subtitle + '" width="' + (project.imageWidth || 1536) + '" height="' + (project.imageHeight || 1024) + '" loading="lazy" decoding="async">' +
          '</picture>';
      } else if (project.schematic === 'glitch-reality') {
        mediaHtml = getGlitchRealitySchematicHtml(false);
      }

      var studyEl = document.createElement('div');
      studyEl.className = 'case-study';
      studyEl.dataset.project = project.id;
      studyEl.innerHTML =
        '<div class="case-study__grid">' +
          '<div class="case-study__narrative">' + stepsHtml + limitsHtml + '</div>' +
          '<aside class="case-study__stage" aria-label="' + project.title + ' visual stage">' +
            '<div class="case-study__stage-bar">' +
              '<span>' + project.title.toUpperCase() + (project.stage ? ' · ' + project.stage.toUpperCase() : '') + '</span>' +
              '<span class="case-study__stage-index">01 / ' + total + '</span>' +
            '</div>' +
            (mediaHtml ? '<div class="case-study__stage-media">' + mediaHtml + '</div>' : '') +
            '<div class="case-study__stage-footer">' +
              '<span class="case-study__stage-caption">' + (firstStep.metric || project.subtitle) + '</span>' +
              '<div class="case-study__stage-actions">' +
                (project.systemTab ? '<button type="button" class="case-study__stage-btn case-study__stage-btn--alt" data-launch-system="' + project.systemTab + '">Try Live Sim ↓</button>' : '') +
                '<button type="button" class="case-study__stage-btn" data-open-project="' + project.id + '">Inspect Dossier ↗</button>' +
              '</div>' +
            '</div>' +
          '</aside>' +
        '</div>';
      studiesWrap.appendChild(studyEl);
    });
  }

  // 2c. Timeline / Achievements from content.achievements
  var timelineWrap = document.getElementById('achievements-timeline');
  if (timelineWrap && Array.isArray(content.achievements) && content.achievements.length) {
    timelineWrap.innerHTML = content.achievements.map(function (ach) {
      return (
        '<div class="timeline__item">' +
          '<div class="timeline__dot"></div>' +
          '<div class="timeline__year">' + ach.year + '</div>' +
          '<h3 class="timeline__title">' + ach.title + '</h3>' +
          '<p class="timeline__description">' + ach.description + '</p>' +
          (ach.badge ? '<span class="timeline__badge">' + ach.badge + '</span>' : '') +
        '</div>'
      );
    }).join('');
  }

  // 3. Navigation smooth scroll hooks
  initAnchorScroll();

  // 4. Skills marquee from content.skills
  var skillsTrack = document.querySelector('.skills__track');
  if (skillsTrack && content.skills && content.skills.length) {
    var skillsHtml = '';
    // Build one set
    content.skills.forEach(function (skill) {
      skillsHtml += '<span class="skills__item">' + skill + '</span>';
      skillsHtml += '<span class="skills__separator">·</span>';
    });
    // Duplicate for seamless loop
    skillsTrack.innerHTML = skillsHtml + skillsHtml;
  }
}


/* ── Preloader ──────────────────────────────────────────── */
function initPreloader() {
  const preloader = document.querySelector('.preloader');
  const counter = document.querySelector('.preloader__counter');
  const lineFill = document.querySelector('.preloader__line-fill');

  // Fallback if GSAP is unavailable
  if (typeof gsap === 'undefined') {
    if (preloader) preloader.style.display = 'none';
    initSite();
    return;
  }

  if (!preloader || !counter) {
    initSite();
    return;
  }

  // ── Real loading progress ──────────────────────────────
  var progress = 0;
  var targetProgress = 0;
  var MINIMUM_DURATION = reducedMotion ? 300 : 850; // ms
  var startTime = performance.now();

  // Track real milestones
  var milestones = {
    fonts: false,
    hero: false,
    image: false,
  };

  function updateTarget() {
    var done = 0;
    var total = 3;
    if (milestones.fonts) done++;
    if (milestones.hero) done++;
    if (milestones.image) done++;
    targetProgress = (done / total) * 100;
  }

  // Milestone 1: Fonts
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      milestones.fonts = true;
      updateTarget();
    });
  } else {
    milestones.fonts = true;
    updateTarget();
  }

  // Milestone 2: Hero canvas ready (initialize after first paint so FCP isn't blocked)
  requestAnimationFrame(function () {
    initThreeScene(false);
    milestones.hero = true;
    updateTarget();
  });

  // Milestone 3: Key image preloaded
  var heroImg = new Image();
  heroImg.onload = heroImg.onerror = function () {
    milestones.image = true;
    updateTarget();
  };
  if (content.projects && content.projects.length && content.projects[0].image) {
    heroImg.src = content.projects[0].imageWebp ? 'assets/command-centre-768.webp' : content.projects[0].image;
  } else {
    milestones.image = true;
    updateTarget();
  }

  // Safety fallback if external font or asset hangs
  setTimeout(function () {
    milestones.fonts = true;
    milestones.hero = true;
    milestones.image = true;
    updateTarget();
  }, 4500);

  // Smooth counter animation driven by real progress
  function tickPreloader() {
    var elapsed = performance.now() - startTime;
    var allDone = milestones.fonts && milestones.hero && milestones.image;
    var timeGate = Math.min(1, elapsed / MINIMUM_DURATION);
    var cap = allDone ? timeGate * 100 : Math.min(targetProgress, 90);

    progress += (cap - progress) * 0.12;
    if (allDone && elapsed >= MINIMUM_DURATION && progress > 99.2) {
      progress = 100;
    }

    var displayVal = Math.round(Math.min(progress, 100));
    counter.textContent = displayVal;
    if (lineFill) {
      lineFill.style.transform = 'scaleX(' + (displayVal / 100) + ')';
    }

    if (displayVal < 100) {
      requestAnimationFrame(tickPreloader);
    } else {
      gsap.to(preloader, {
        clipPath: 'inset(0 0 100% 0)',
        duration: reducedMotion ? 0.2 : 0.7,
        ease: 'expo.inOut',
        delay: 0.05,
        onComplete: function () {
          preloader.style.display = 'none';
          initSite();
        },
      });
    }
  }

  requestAnimationFrame(tickPreloader);
}


/* ── Site Init (after preloader reveal) ──────────────────── */
function initSite() {
  initLenis();
  initCursor();
  initMobileMenu();
  initSoundToggle();
  initCommandPalette();
  initSystemsTabs();
  initHeroAnimations();
  initThreeScene();

  // Schedule below-the-fold setup in short chunks so main thread stays <50ms per task
  setTimeout(function () {
    initAboutReveal();
    initScrollProgress();
    initFooterClock();
  }, 40);

  setTimeout(function () {
    initWorkSection();
    initSkillsMarquee();
  }, 110);

  setTimeout(function () {
    initAgentsVisualization();
    initAchievementsReveal();
    initContactAnimations();
  }, 180);

  setTimeout(function () {
    initMagneticButtons();
    initSectionReveals();
  }, 250);
}


/* ── Lenis Smooth Scroll ────────────────────────────────── */
function initLenis() {
  if (typeof Lenis === 'undefined') return;

  lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: 'vertical',
    smoothWheel: true,
  });

  if (typeof ScrollTrigger !== 'undefined') {
    lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);
  }
}


/* ── Anchor Smooth Scrolling ────────────────────────────── */
function initAnchorScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#' || targetId === '') {
        e.preventDefault();
        if (lenis) lenis.scrollTo(0, { duration: 1.2 });
        else window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        if (lenis) lenis.scrollTo(target, { duration: 1.2 });
        else target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}


/* ── Mobile Menu ────────────────────────────────────────── */
function initMobileMenu() {
  var burger = document.getElementById('nav-burger');
  var menu = document.getElementById('mobile-menu');
  if (!burger || !menu) return;

  var menuLinks = menu.querySelectorAll('a');
  var isOpen = false;

  function openMenu() {
    isOpen = true;
    menu.hidden = false;
    // Force reflow for clip-path transition
    void menu.offsetHeight;
    menu.classList.add('is-open');
    burger.classList.add('is-active');
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Close menu');
    document.body.style.overflow = 'hidden';
    if (lenis) lenis.stop();
    var mainEl = document.getElementById('main-content');
    var footerEl = document.querySelector('.footer');
    if (mainEl) mainEl.setAttribute('inert', '');
    if (footerEl) footerEl.setAttribute('inert', '');

    // Stagger link reveals
    menuLinks.forEach(function (link, i) {
      link.style.transitionDelay = (i * 0.05 + 0.15) + 's';
    });

    // Focus first link after transition
    setTimeout(function () {
      if (isOpen && menuLinks.length) menuLinks[0].focus();
    }, reducedMotion ? 20 : 400);
  }

  function closeMenu(restoreFocus) {
    if (restoreFocus === undefined) restoreFocus = true;
    isOpen = false;
    menu.classList.remove('is-open');
    burger.classList.remove('is-active');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Open menu');
    document.body.style.overflow = '';
    if (lenis) lenis.start();
    var mainEl = document.getElementById('main-content');
    var footerEl = document.querySelector('.footer');
    if (mainEl) mainEl.removeAttribute('inert');
    if (footerEl) footerEl.removeAttribute('inert');

    menuLinks.forEach(function (link) {
      link.style.transitionDelay = '0s';
    });

    // Hide after transition
    setTimeout(function () {
      if (!isOpen) menu.hidden = true;
    }, reducedMotion ? 20 : 600);

    if (restoreFocus) burger.focus();
  }

  burger.addEventListener('click', function () {
    if (isOpen) closeMenu(true);
    else openMenu();
  });

  // Close on link click
  menuLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      closeMenu(false);
    });
  });

  // Escape to close
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isOpen) {
      closeMenu(true);
    }
  });

  // Focus trap
  menu.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab' || !isOpen) return;
    var focusable = menu.querySelectorAll('a, button, [tabindex]:not([tabindex="-1"])');
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });
}


/* ── Custom Cursor ──────────────────────────────────────── */
let _cursorInitialized = false;

function stopCursorLoop() {
  if (cursorRafId) {
    cancelAnimationFrame(cursorRafId);
    cursorRafId = null;
  }
}

function startCursorLoop() {
  if (isMobile || document.hidden || cursorRafId || !cursorRing) return;

  function updateCursor() {
    if (isMobile || document.hidden) {
      cursorRafId = null;
      return;
    }
    var dx = mouseX - ringX;
    var dy = mouseY - ringY;
    ringX += dx * 0.14;
    ringY += dy * 0.14;
    gsap.set(cursorRing, { x: ringX, y: ringY });
    if (cursorText) {
      gsap.set(cursorText, { x: ringX, y: ringY });
    }
    if (Math.abs(dx) < 0.05 && Math.abs(dy) < 0.05) {
      ringX = mouseX;
      ringY = mouseY;
      gsap.set(cursorRing, { x: ringX, y: ringY });
      if (cursorText) gsap.set(cursorText, { x: ringX, y: ringY });
      cursorRafId = null;
      return;
    }
    cursorRafId = requestAnimationFrame(updateCursor);
  }
  cursorRafId = requestAnimationFrame(updateCursor);
}

function initCursor() {
  if (isMobile || _cursorInitialized) return;

  cursorDot = document.querySelector('.cursor-dot');
  cursorRing = document.querySelector('.cursor-ring');
  cursorText = document.querySelector('.cursor-text');

  if (!cursorDot || !cursorRing) return;
  _cursorInitialized = true;

  document.addEventListener('mousemove', (e) => {
    if (isMobile) return;
    mouseX = e.clientX;
    mouseY = e.clientY;

    gsap.set(cursorDot, { x: mouseX, y: mouseY });
    startCursorLoop();

    // Pass normalized coordinates to Three.js sculpture + subtle hero type depth
    const nx = (mouseX / window.innerWidth) * 2 - 1;
    const ny = -(mouseY / window.innerHeight) * 2 + 1;
    if (window.HeroScene && typeof window.HeroScene.onMouseMove === 'function') {
      window.HeroScene.onMouseMove(nx, ny);
    }
    if (!reducedMotion && window.scrollY < window.innerHeight) {
      const heroContent = document.querySelector('.hero__content');
      if (heroContent) {
        gsap.to(heroContent, {
          x: -nx * 10,
          y: ny * 8,
          duration: 0.6,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      }
    }
  });

  // Per-context cursor states via event delegation
  document.addEventListener('mouseover', (e) => {
    if (isMobile) return;
    if (e.target.closest('#agents-canvas')) {
      document.body.classList.add('cursor-agents');
      if (cursorText) cursorText.textContent = 'MESH';
      return;
    }
    var extLink = e.target.closest('a[target="_blank"]');
    if (extLink) {
      document.body.classList.add('cursor-external');
      if (cursorText) cursorText.textContent = '↗';
      return;
    }
    if (e.target.closest('.case-study__stage-btn')) {
      document.body.classList.add('cursor-project');
      if (cursorText) cursorText.textContent = 'VIEW';
      return;
    }
    if (e.target.closest('a, button, .nav__link, .contact__link, .magnetic-btn, .project-detail__close')) {
      document.body.classList.add('cursor-hover');
    }
  });

  document.addEventListener('mouseout', (e) => {
    if (isMobile) return;
    if (e.target.closest('#agents-canvas')) {
      document.body.classList.remove('cursor-agents');
    }
    if (e.target.closest('a[target="_blank"]')) {
      document.body.classList.remove('cursor-external');
    }
    if (e.target.closest('.case-study__stage-btn')) {
      document.body.classList.remove('cursor-project');
    }
    if (e.target.closest('a, button, .nav__link, .contact__link, .magnetic-btn, .project-detail__close')) {
      document.body.classList.remove('cursor-hover');
    }
  });
}


/* ── Hero Animations ────────────────────────────────────── */
function initHeroAnimations() {
  const nameWords = document.querySelectorAll('.hero__name .word-inner');
  const tagline = document.querySelector('.hero__tagline .line-inner');
  const scrollIndicator = document.querySelector('.hero__scroll-indicator');

  if (reducedMotion || typeof gsap === 'undefined') {
    nameWords.forEach((w) => (w.style.transform = 'translateY(0)'));
    if (tagline) tagline.style.transform = 'translateY(0)';
    if (scrollIndicator) scrollIndicator.style.opacity = '1';
    return;
  }

  const tl = gsap.timeline({ delay: 0.15 });

  tl.to(nameWords, {
    y: 0,
    duration: 1.2,
    ease: 'power4.out',
    stagger: 0.08,
  });

  if (tagline) {
    tl.to(tagline, {
      y: 0,
      duration: 0.8,
      ease: 'power4.out',
    }, '-=0.6');
  }

  if (scrollIndicator) {
    tl.fromTo(scrollIndicator,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' },
      '-=0.3'
    );
  }

  // Scroll-linked hero depth overlap & sculpture morph
  if (typeof ScrollTrigger !== 'undefined') {
    const heroWordsWrap = document.querySelectorAll('.hero__name .word');
    const heroTagline = document.querySelector('.hero__tagline');
    ScrollTrigger.create({
      trigger: '.hero',
      start: 'top top',
      end: 'bottom top',
      scrub: true,
      onUpdate: (self) => {
        const p = self.progress;
        if (window.HeroScene && typeof window.HeroScene.setScrollProgress === 'function') {
          window.HeroScene.setScrollProgress(p);
        }
        if (heroWordsWrap.length >= 2) {
          gsap.set(heroWordsWrap[0], { x: -p * 48, y: -p * 40, opacity: Math.max(0, 1 - p * 1.4) });
          gsap.set(heroWordsWrap[1], { x: p * 48, y: -p * 40, opacity: Math.max(0, 1 - p * 1.4) });
        }
        if (heroTagline) {
          gsap.set(heroTagline, { y: -p * 24, opacity: Math.max(0, 1 - p * 1.8) });
        }
        if (scrollIndicator) {
          gsap.set(scrollIndicator, { opacity: Math.max(0, 1 - p * 4) });
        }
      },
    });
  }
}


/* ── Three.js Scene ─────────────────────────────────────── */
let _threeSceneInitialized = false;
function initThreeScene(startLoop) {
  if (startLoop === undefined) startLoop = true;
  if (typeof THREE === 'undefined' || !window.HeroScene) return;

  if (!_threeSceneInitialized) {
    _threeSceneInitialized = true;
    try {
      window.HeroScene.init();
    } catch (e) {
      console.warn('[HeroScene] Init failed:', e);
      return;
    }

    if (typeof ScrollTrigger !== 'undefined') {
      ScrollTrigger.create({
        trigger: '.hero',
        start: 'top bottom',
        end: 'bottom top',
        onEnter: () => window.HeroScene.resume(),
        onLeave: () => window.HeroScene.pause(),
        onEnterBack: () => window.HeroScene.resume(),
        onLeaveBack: () => window.HeroScene.pause(),
      });
    }
  }

  if (startLoop) {
    window.HeroScene.resume();
  }
}


/* ── About Section — Word-by-Word Scroll Scrub ──────────── */
function initAboutReveal() {
  const aboutWords = document.querySelectorAll('.about__text .word');
  if (!aboutWords.length) return;

  if (reducedMotion || typeof ScrollTrigger === 'undefined') {
    aboutWords.forEach((w) => w.classList.add('is-revealed'));
    return;
  }

  ScrollTrigger.create({
    trigger: '.about__text',
    start: 'top 75%',
    end: 'bottom 40%',
    scrub: true,
    onUpdate: (self) => {
      const totalWords = aboutWords.length;
      const wordsToReveal = Math.floor(self.progress * totalWords);
      aboutWords.forEach((word, i) => {
        if (i <= wordsToReveal) {
          word.classList.add('is-revealed');
        } else {
          word.classList.remove('is-revealed');
        }
      });
    },
  });

  const metaWrap = document.querySelector('.about__meta');
  const metaItems = document.querySelectorAll('.about__meta-item');
  if (metaWrap && metaItems.length && typeof gsap !== 'undefined' && typeof IntersectionObserver !== 'undefined') {
    gsap.set(metaItems, { y: 30, opacity: 0 });
    const obs = new IntersectionObserver((entries) => {
      if (entries[0] && entries[0].isIntersecting) {
        obs.disconnect();
        gsap.to(metaItems, { y: 0, opacity: 1, duration: 0.8, ease: 'power4.out', stagger: 0.1, clearProps: 'transform,opacity' });
      }
    }, { rootMargin: '0px 0px -12% 0px' });
    obs.observe(metaWrap);
  }
}


/* ── Helper: Schematic Visual for Glitch Reality ────────── */
function getGlitchRealitySchematicHtml(compact) {
  return (
    '<div class="gr-schematic' + (compact ? ' gr-schematic--compact' : '') + '" aria-hidden="true">' +
      '<div class="gr-schematic__row">' +
        '<div class="gr-schematic__box">' +
          '<span class="gr-schematic__tag">01 // CLAIMED</span>' +
          '<span class="gr-schematic__name">RED AGENT</span>' +
          '<span class="gr-schematic__sub">CWE-89 · SQLi L5-6</span>' +
        '</div>' +
        '<span class="gr-schematic__arrow">→</span>' +
        '<div class="gr-schematic__box">' +
          '<span class="gr-schematic__tag">02 // PROPOSED</span>' +
          '<span class="gr-schematic__name">BLUE AGENT</span>' +
          '<span class="gr-schematic__sub">db.raw(?, [u,p])</span>' +
        '</div>' +
        '<span class="gr-schematic__arrow">→</span>' +
        '<div class="gr-schematic__box gr-schematic__box--solid">' +
          '<span class="gr-schematic__tag">03 // CHECKED</span>' +
          '<span class="gr-schematic__name">VERIFIER</span>' +
          '<span class="gr-schematic__sub">6/6 SQLite Cases</span>' +
        '</div>' +
      '</div>' +
      (!compact
        ? '<div class="gr-schematic__footer">' +
            '<span>TS / JS TARGET · ZOD · SSE · DOCKER RUNNER</span>' +
            '<span>82 VITEST TESTS</span>' +
          '</div>'
        : '') +
    '</div>'
  );
}

/* ── Helper: Rich Project Previews for Cursor Hover ────── */
function getProjectPreviewHtml(projectId) {
  var project = content.projects.find(function (p) { return p.id === projectId; });
  if (!project) return '';

  var titleUpper = (project.title || '').toUpperCase();
  var catUpper = (project.category || '').toUpperCase();
  var year = project.year || '';
  var imgSrc = project.image || '';
  var imgAlt = project.title + ' preview';
  var webpSrcset = project.imageSrcset || project.imageWebp || '';
  var w = project.imageWidth || 1536;
  var h = project.imageHeight || 1024;

  var mediaHtml = '';
  if (imgSrc) {
    mediaHtml =
      '<picture>' +
        (webpSrcset ? '<source type="image/webp" srcset="' + webpSrcset + '" sizes="380px">' : '') +
        '<img src="' + imgSrc + '" alt="' + imgAlt + '" class="work__preview-img" width="' + w + '" height="' + h + '" loading="lazy" decoding="async">' +
      '</picture>';
  } else if (project.schematic === 'glitch-reality') {
    mediaHtml = getGlitchRealitySchematicHtml(true);
  }

  return (
    '<div class="work__preview-card">' +
      '<div class="work__preview-header">' +
        '<span>' + titleUpper + '</span>' +
        '<span class="work__preview-tag">' + catUpper + '</span>' +
      '</div>' +
      '<div class="work__preview-body">' +
        mediaHtml +
      '</div>' +
      '<div class="work__preview-footer">' +
        '<span>' + (project.tech ? project.tech.slice(0, 3).join(' · ') : '') + '</span>' +
        '<span style="color:#EDEDE8">' + year + '</span>' +
      '</div>' +
    '</div>'
  );
}

/* ── Work / Projects & Cursor Preview ───────────────────── */
function initWorkSection() {
  const workItems = document.querySelectorAll('.work__item');
  const preview = document.querySelector('.work__preview');
  const previewMedia = document.querySelector('.work__preview-media');

  let previewTarget = { x: 0, y: 0 };
  let previewCurrent = { x: 0, y: 0 };
  let currentActiveId = null;
  let previewVisible = false;

  if (!workItems.length) return;

  function stopPreviewFollower() {
    if (previewRafId) {
      cancelAnimationFrame(previewRafId);
      previewRafId = null;
    }
  }

  function startPreviewFollower() {
    if (isMobile || document.hidden || !preview || !previewVisible || previewRafId) return;

    function updatePreviewFollower() {
      if (isMobile || document.hidden || !previewVisible) {
        previewRafId = null;
        return;
      }
      var dx = previewTarget.x - previewCurrent.x;
      var dy = previewTarget.y - previewCurrent.y;
      previewCurrent.x += dx * 0.14;
      previewCurrent.y += dy * 0.14;
      preview.style.transform = 'translate3d(' + previewCurrent.x + 'px, ' + previewCurrent.y + 'px, 0)';

      if (Math.abs(dx) < 0.1 && Math.abs(dy) < 0.1) {
        previewCurrent.x = previewTarget.x;
        previewCurrent.y = previewTarget.y;
        preview.style.transform = 'translate3d(' + previewCurrent.x + 'px, ' + previewCurrent.y + 'px, 0)';
        previewRafId = null;
        return;
      }
      previewRafId = requestAnimationFrame(updatePreviewFollower);
    }
    previewRafId = requestAnimationFrame(updatePreviewFollower);
  }

  if (!reducedMotion && typeof gsap !== 'undefined' && typeof IntersectionObserver !== 'undefined') {
    gsap.set(workItems, { y: 50, opacity: 0 });
    const workObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        workObs.unobserve(entry.target);
        gsap.to(entry.target, { y: 0, opacity: 1, duration: 0.8, ease: 'power4.out', clearProps: 'transform,opacity' });
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    workItems.forEach((item) => workObs.observe(item));
  }

  workItems.forEach((item, i) => {
    item.setAttribute('tabindex', '0');

    // Hover state & cursor preview
    item.addEventListener('mouseenter', (e) => {
      document.body.classList.add('cursor-project');
      if (cursorText) cursorText.textContent = 'VIEW';

      if (!isMobile && preview && previewMedia) {
        const projectId = item.dataset.project;
        if (projectId !== currentActiveId) {
          currentActiveId = projectId;
          const html = getProjectPreviewHtml(projectId);
          if (html) {
            previewMedia.innerHTML = html;
          }
        }
        const desiredX = e.clientX + 35;
        const desiredY = e.clientY - 120;
        const maxX = window.innerWidth - 400;
        const maxY = window.innerHeight - 260;
        previewTarget.x = Math.max(20, Math.min(desiredX, maxX));
        previewTarget.y = Math.max(20, Math.min(desiredY, maxY));
        if (!previewVisible) {
          previewCurrent.x = previewTarget.x;
          previewCurrent.y = previewTarget.y;
          preview.style.transform = 'translate3d(' + previewCurrent.x + 'px, ' + previewCurrent.y + 'px, 0)';
        }
        previewVisible = true;
        preview.classList.add('is-visible');
        startPreviewFollower();
      }
    });

    item.addEventListener('mouseleave', () => {
      document.body.classList.remove('cursor-project');
      if (preview) {
        previewVisible = false;
        preview.classList.remove('is-visible');
        stopPreviewFollower();
      }
    });

    item.addEventListener('mousemove', (e) => {
      if (isMobile) return;
      // Offset preview slightly to the top-right of cursor with boundary bounds
      const desiredX = e.clientX + 35;
      const desiredY = e.clientY - 120;
      const maxX = window.innerWidth - 400;
      const maxY = window.innerHeight - 260;

      previewTarget.x = Math.max(20, Math.min(desiredX, maxX));
      previewTarget.y = Math.max(20, Math.min(desiredY, maxY));
      startPreviewFollower();
    });

    // Click or keyboard Enter/Space to open detail modal
    item.addEventListener('click', (e) => {
      e.preventDefault();
      openProjectDetail(item.dataset.project, e);
    });
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openProjectDetail(item.dataset.project, e);
      }
    });
  });

  // Case study pinned scroll narrative triggers
  initCaseStudies();
}

function initCaseStudies() {
  var studies = document.querySelectorAll('.case-study');
  if (!studies.length) return;

  studies.forEach(function (study) {
    var projectId = study.dataset.project;
    var project = content.projects.find(function (p) { return p.id === projectId; });
    var steps = study.querySelectorAll('.case-study__step');
    var stageIndex = study.querySelector('.case-study__stage-index');
    var stageCaption = study.querySelector('.case-study__stage-caption');
    var openBtn = study.querySelector('[data-open-project]');
    var simJumpBtn = study.querySelector('[data-launch-system]');
    var total = String(steps.length).padStart(2, '0');

    if (openBtn) {
      openBtn.addEventListener('click', function (e) {
        openProjectDetail(projectId, e);
      });
    }
    if (simJumpBtn) {
      simJumpBtn.addEventListener('click', function () {
        launchSystemWorkbench(simJumpBtn.dataset.launchSystem);
      });
    }

    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      steps.forEach(function (s) { s.classList.add('is-active'); });
      return;
    }

    function activateStep(idx) {
      steps.forEach(function (s, i) {
        s.classList.toggle('is-active', i === idx);
      });
      if (stageIndex) {
        stageIndex.textContent = String(idx + 1).padStart(2, '0') + ' / ' + total;
      }
      if (stageCaption && project && project.caseStudy && project.caseStudy[idx]) {
        stageCaption.textContent = project.caseStudy[idx].metric || project.subtitle;
      }
    }

    var stepObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var idx = parseInt(entry.target.dataset.step, 10);
          if (!isNaN(idx)) activateStep(idx);
        }
      });
    }, { rootMargin: '-38% 0px -38% 0px', threshold: 0 });

    steps.forEach(function (step) {
      stepObs.observe(step);
    });
  });
}


/* ── Project Detail Overlay Modal ───────────────────────── */
var _projectTriggerEl = null; // element that opened the modal
var _modalOrigin = { top: 50, right: 50, bottom: 50, left: 50, xPct: 50, yPct: 50 };

function computeModalOrigin(triggerEvent) {
  var cx = window.innerWidth * 0.5;
  var cy = window.innerHeight * 0.5;
  if (triggerEvent && typeof triggerEvent.clientX === 'number' && triggerEvent.clientX > 0) {
    cx = triggerEvent.clientX;
    cy = triggerEvent.clientY;
  } else if (_projectTriggerEl && typeof _projectTriggerEl.getBoundingClientRect === 'function') {
    var rect = _projectTriggerEl.getBoundingClientRect();
    if (rect.width > 0 || rect.height > 0) {
      cx = rect.left + rect.width * 0.5;
      cy = rect.top + rect.height * 0.5;
    }
  }
  var xPct = Math.max(5, Math.min(95, (cx / window.innerWidth) * 100));
  var yPct = Math.max(5, Math.min(95, (cy / window.innerHeight) * 100));
  return {
    top: Math.max(0, yPct - 4),
    right: Math.max(0, 100 - xPct - 6),
    bottom: Math.max(0, 100 - yPct - 4),
    left: Math.max(0, xPct - 6),
    xPct: xPct,
    yPct: yPct,
  };
}

function openProjectDetail(projectId, triggerEvent) {
  const project = content.projects.find((p) => p.id === projectId);
  if (!project) return;

  const detail = document.querySelector('.project-detail');
  if (!detail) return;

  // Save trigger for returning focus on close
  _projectTriggerEl = document.activeElement;
  _modalOrigin = computeModalOrigin(triggerEvent);

  const stageEl = detail.querySelector('.project-detail__stage');
  if (stageEl) {
    if (project.stage) {
      stageEl.textContent = project.stage;
      stageEl.hidden = false;
    } else {
      stageEl.textContent = '';
      stageEl.hidden = true;
    }
  }

  detail.querySelector('.project-detail__title').textContent = project.title;
  detail.querySelector('.project-detail__description').textContent = project.description;

  const metaValues = detail.querySelectorAll('.project-detail__meta-value');
  if (metaValues[0]) metaValues[0].textContent = project.year;
  if (metaValues[1]) metaValues[1].textContent = project.category;
  if (metaValues[2]) metaValues[2].textContent = project.tech.join(', ');

  const link = detail.querySelector('.project-detail__primary-link') || detail.querySelector('.project-detail__link');
  if (link) {
    link.href = project.link;
    const span = link.querySelector('span');
    if (span) span.textContent = project.linkText || 'View Project';
  }

  // Handle interactive simulation deep-link button
  const simBtn = document.getElementById('project-detail-sim-btn');
  if (simBtn) {
    if (project.systemTab) {
      simBtn.hidden = false;
      simBtn.onclick = function () {
        closeProjectDetail();
        setTimeout(function () {
          launchSystemWorkbench(project.systemTab);
        }, reducedMotion ? 30 : 350);
      };
    } else {
      simBtn.hidden = true;
      simBtn.onclick = null;
    }
  }

  // Handle Known Limits disclosure
  const limitsEl = document.getElementById('project-detail-limits');
  if (limitsEl) {
    if (Array.isArray(project.knownLimits) && project.knownLimits.length) {
      limitsEl.hidden = false;
      limitsEl.innerHTML =
        '<details class="gr-limits">' +
          '<summary class="gr-limits__summary">' +
            '<span>Known limits</span>' +
            '<span class="gr-limits__hint">Scope boundaries · Click to expand</span>' +
          '</summary>' +
          '<ul class="gr-limits__list">' +
            project.knownLimits.map(function (l) { return '<li>' + l + '</li>'; }).join('') +
          '</ul>' +
        '</details>';
    } else {
      limitsEl.hidden = true;
      limitsEl.innerHTML = '';
    }
  }

  // Handle project media / screenshot
  const mediaContainer = detail.querySelector('.project-detail__media');
  const sourceWebp = detail.querySelector('.project-detail__source-webp');
  const imgEl = detail.querySelector('.project-detail__image');
  if (imgEl && mediaContainer) {
    if (project.image) {
      if (sourceWebp) {
        sourceWebp.srcset = project.imageSrcset || project.imageWebp || '';
      }
      imgEl.src = project.image;
      imgEl.alt = project.title + ' — Architecture & Interface';
      if (project.imageWidth) imgEl.width = project.imageWidth;
      if (project.imageHeight) imgEl.height = project.imageHeight;
      mediaContainer.style.display = 'block';
    } else {
      mediaContainer.style.display = 'none';
      if (sourceWebp) sourceWebp.srcset = '';
      imgEl.removeAttribute('src');
      imgEl.alt = '';
    }
  }

  detail.hidden = false;
  void detail.offsetHeight;
  detail.scrollTop = 0;
  detail.classList.add('is-open');
  document.body.classList.add('is-modal-open');

  // Set background content inert
  var navEl = document.querySelector('.nav');
  var mainEl = document.getElementById('main-content');
  var footerEl = document.querySelector('.footer');
  if (navEl) navEl.setAttribute('inert', '');
  if (mainEl) mainEl.setAttribute('inert', '');
  if (footerEl) footerEl.setAttribute('inert', '');

  if (!reducedMotion && typeof gsap !== 'undefined') {
    var fromClip = 'inset(' +
      _modalOrigin.top.toFixed(1) + '% ' +
      _modalOrigin.right.toFixed(1) + '% ' +
      _modalOrigin.bottom.toFixed(1) + '% ' +
      _modalOrigin.left.toFixed(1) + '%)';

    gsap.set(detail, {
      transformOrigin: _modalOrigin.xPct.toFixed(1) + '% ' + _modalOrigin.yPct.toFixed(1) + '%',
    });
    gsap.fromTo(detail,
      { clipPath: fromClip, scale: 0.94, opacity: 0.85 },
      { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, opacity: 1, duration: 0.75, ease: 'expo.inOut', clearProps: 'scale,opacity' }
    );
  }

  // Stop Lenis background scrolling and allow native touchpad scrolling inside detail
  if (lenis) lenis.stop();
  document.body.style.overflow = 'hidden';

  // Prevent touchpad wheel and touch gestures from being intercepted by window Lenis
  if (!detail._hasScrollGuards) {
    detail.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true });
    detail.addEventListener('touchmove', (e) => e.stopPropagation(), { passive: true });
    detail._hasScrollGuards = true;
  }

  // Focus the close button
  var closeBtn = document.getElementById('project-detail-close');
  if (closeBtn) {
    setTimeout(function () { closeBtn.focus(); }, 100);
  }
}

function closeProjectDetail() {
  const detail = document.querySelector('.project-detail');
  if (!detail) return;

  // Remove inert from background content
  var navEl = document.querySelector('.nav');
  var mainEl = document.getElementById('main-content');
  var footerEl = document.querySelector('.footer');
  if (navEl) navEl.removeAttribute('inert');
  if (mainEl) mainEl.removeAttribute('inert');
  if (footerEl) footerEl.removeAttribute('inert');

  document.body.classList.remove('is-modal-open');

  if (!reducedMotion && typeof gsap !== 'undefined') {
    var toClip = 'inset(' +
      _modalOrigin.top.toFixed(1) + '% ' +
      _modalOrigin.right.toFixed(1) + '% ' +
      _modalOrigin.bottom.toFixed(1) + '% ' +
      _modalOrigin.left.toFixed(1) + '%)';

    gsap.to(detail, {
      clipPath: toClip,
      scale: 0.95,
      opacity: 0.8,
      duration: 0.55,
      ease: 'expo.inOut',
      onComplete: () => {
        detail.classList.remove('is-open');
        detail.style.clipPath = '';
        detail.style.transform = '';
        detail.style.opacity = '';
        detail.hidden = true;
      },
    });
  } else {
    detail.classList.remove('is-open');
    detail.hidden = true;
  }

  if (lenis) lenis.start();
  document.body.style.overflow = '';

  // Return focus to trigger element
  if (_projectTriggerEl && typeof _projectTriggerEl.focus === 'function') {
    _projectTriggerEl.focus();
    _projectTriggerEl = null;
  }
}

// Close button event listener (replaces inline onclick)
function initProjectDetailControls() {
  var closeBtn = document.getElementById('project-detail-close');
  if (closeBtn && !closeBtn._boundClose) {
    closeBtn.addEventListener('click', closeProjectDetail);
    closeBtn._boundClose = true;
  }
}

// Keyboard: Escape closes modal + focus trap
document.addEventListener('keydown', (e) => {
  const detail = document.querySelector('.project-detail');
  if (!detail || !detail.classList.contains('is-open')) return;

  if (e.key === 'Escape') {
    closeProjectDetail();
    return;
  }

  // Focus trap
  if (e.key === 'Tab') {
    var focusable = detail.querySelectorAll(
      'a[href], button, textarea, input, select, [tabindex]:not([tabindex="-1"])'
    );
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
});


/* ── Systems Tab Switcher & Dual Architecture Workbench ── */
var _activeSystemTab = 'cybersentinel';

function activateSystemTab(tabId) {
  _activeSystemTab = tabId === 'glitch-reality' ? 'glitch-reality' : 'cybersentinel';
  var isCyber = _activeSystemTab === 'cybersentinel';

  document.querySelectorAll('[data-system-tab]').forEach(function (btn) {
    var active = btn.dataset.systemTab === _activeSystemTab;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });

  var cyberPanel = document.getElementById('agents-panel-cyber');
  var glitchPanel = document.getElementById('agents-panel-glitch');
  var cyberControls = document.getElementById('agents-cyber-controls');
  if (cyberPanel) cyberPanel.hidden = !isCyber;
  if (glitchPanel) glitchPanel.hidden = isCyber;
  if (cyberControls) cyberControls.hidden = !isCyber;

  if (window.agentViz) {
    if (isCyber) {
      window.agentViz.onResize();
      window.agentViz.resume();
    } else {
      window.agentViz.pause();
    }
  }
}

function launchSystemWorkbench(tabId) {
  activateSystemTab(tabId);
  var sec = document.getElementById('agents');
  if (sec) {
    if (lenis) lenis.scrollTo(sec, { duration: 0.9 });
    else sec.scrollIntoView({ behavior: 'smooth' });
  }
}

function initSystemsTabs() {
  var tabs = document.querySelectorAll('[data-system-tab]');
  if (!tabs.length) return;

  tabs.forEach(function (btn, idx) {
    btn.addEventListener('click', function () {
      activateSystemTab(btn.dataset.systemTab);
    });
    btn.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        var next = tabs[(idx + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
        if (next) {
          next.focus();
          activateSystemTab(next.dataset.systemTab);
        }
      }
    });
  });

  if (window.GlitchRealityModule && typeof window.GlitchRealityModule.init === 'function') {
    window.GlitchRealityModule.init();
  }
}

/* ── Agents Visualization ───────────────────────────────── */
function initAgentsVisualization() {
  if (!window.AgentVisualization) return;

  try {
    window.agentViz = new AgentVisualization();
    window.agentViz.init('agents-canvas');
    // Pause offscreen until ScrollTrigger enters #agents
    window.agentViz.pause();

    if (typeof ScrollTrigger !== 'undefined') {
      ScrollTrigger.create({
        trigger: '#agents',
        start: 'top bottom',
        end: 'bottom top',
        onEnter: () => { if (_activeSystemTab === 'cybersentinel') window.agentViz.resume(); },
        onLeave: () => window.agentViz.pause(),
        onEnterBack: () => { if (_activeSystemTab === 'cybersentinel') window.agentViz.resume(); },
        onLeaveBack: () => window.agentViz.pause(),
      });
    }

    initThreatSimulation();
  } catch (err) {
    console.warn('[AgentVisualization] Failed to initialize:', err);
  }
}

function initThreatSimulation() {
  var simBtn = document.getElementById('agents-sim-btn');
  var logList = document.getElementById('agents-log-list');
  var logStatus = document.getElementById('agents-log-status');
  if (!simBtn || !logList || !logStatus) return;

  var simRunning = false;
  var simTimers = [];

  var steps = [
    { delay: 0,    time: '+0.00s', node: 0, edge: [0, 2], agent: 'A1 // THREAT DETECT',    msg: 'Scanning simulated stream (114,185 validation flows model). Anomalous flow signature flagged.' },
    { delay: 1400, time: '+1.40s', node: 1, edge: [1, 2], agent: 'A2 // ANOMALY DETECT',   msg: 'Behavioral deviation verified across 5-agent mesh.' },
    { delay: 2800, time: '+2.80s', node: 2, edge: [2, 3], agent: 'COMMAND ORCHESTRATOR',   msg: 'Aggregating A1 + A2 signals. Routing payload to Evidence Fusion.' },
    { delay: 4300, time: '+4.30s', node: 3, edge: [3, 4], agent: 'A3 // EVIDENCE FUSION',  msg: 'Consensus confirmed (99.996% accuracy · 0.99990 Macro-F1 benchmark).' },
    { delay: 5800, time: '+5.80s', node: 4, edge: [2, 4], agent: 'A5 // ADAPTIVE DEFENSE', msg: 'Stateful policy activation: IP block mitigation & temporal expiry armed.' },
    { delay: 7300, time: '+7.30s', node: 4, edge: null,   agent: 'A5 // CAUSAL REPLAY',    msg: 'Causal replay intervention validated. Simulation complete.' }
  ];

  function appendLog(step) {
    var li = document.createElement('li');
    li.className = 'agents__log-item';
    li.innerHTML =
      '<span class="agents__log-time">' + step.time + '</span>' +
      '<div>' +
        '<span class="agents__log-agent">' + step.agent + '</span>' +
        '<span class="agents__log-msg">' + step.msg + '</span>' +
      '</div>';
    logList.appendChild(li);
    logList.scrollTop = logList.scrollHeight;
  }

  function clearTimers() {
    simTimers.forEach(function (t) { clearTimeout(t); });
    simTimers = [];
  }

  simBtn.addEventListener('click', function () {
    if (simRunning) return;
    clearTimers();
    logList.innerHTML = '';

    if (reducedMotion) {
      steps.forEach(function (step) { appendLog(step); });
      if (window.agentViz) window.agentViz.pulseNode(4, null);
      logStatus.textContent = 'MITIGATED';
      simBtn.textContent = 'Re-run Simulation';
      return;
    }

    simRunning = true;
    simBtn.disabled = true;
    simBtn.textContent = 'Simulation Active...';
    logStatus.textContent = 'ACTIVE';
    if (window.agentViz) window.agentViz.resume();

    steps.forEach(function (step, index) {
      var timer = setTimeout(function () {
        appendLog(step);
        playUiClick(480 + index * 70);
        if (window.agentViz) {
          window.agentViz.pulseNode(step.node, step.edge);
        }
        if (index === steps.length - 1) {
          simRunning = false;
          simBtn.disabled = false;
          simBtn.textContent = 'Re-run Simulation';
          logStatus.textContent = 'MITIGATED';
        }
      }, step.delay);
      simTimers.push(timer);
    });
  });
}


/* ── Skills Marquee (scroll-velocity reactive) ──────────── */
function initSkillsMarquee() {
  const skillsSection = document.querySelector('.skills');
  const track = document.querySelector('.skills__track');
  if (!skillsSection || reducedMotion || typeof gsap === 'undefined') return;

  if (typeof IntersectionObserver !== 'undefined') {
    gsap.set(skillsSection, { opacity: 0 });
    const obs = new IntersectionObserver((entries) => {
      if (entries[0] && entries[0].isIntersecting) {
        obs.disconnect();
        gsap.to(skillsSection, { opacity: 1, duration: 0.9, ease: 'power2.out', clearProps: 'opacity' });
      }
    }, { threshold: 0.05 });
    obs.observe(skillsSection);
  }

  if (track && lenis && typeof track.getAnimations === 'function') {
    var decayTimer = null;
    lenis.on('scroll', function (e) {
      var vel = e && typeof e.velocity === 'number' ? e.velocity : 0;
      var absVel = Math.min(28, Math.abs(vel));
      var anims = track.getAnimations();
      if (anims && anims[0]) {
        anims[0].playbackRate = 1 + absVel * 0.14;
      }
      var skew = Math.max(-4, Math.min(4, vel * 0.2));
      gsap.set(track, { skewX: skew });

      clearTimeout(decayTimer);
      decayTimer = setTimeout(function () {
        var curAnims = track.getAnimations();
        if (curAnims && curAnims[0]) curAnims[0].playbackRate = 1;
        gsap.to(track, { skewX: 0, duration: 0.45, ease: 'power3.out' });
      }, 120);
    });
  }
}


/* ── Achievements Reveal ────────────────────────────────── */
function initAchievementsReveal() {
  const items = document.querySelectorAll('.timeline__item');
  if (!items.length || reducedMotion || typeof gsap === 'undefined') return;

  if (typeof IntersectionObserver !== 'undefined') {
    gsap.set(items, { x: -30, opacity: 0 });
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        obs.unobserve(entry.target);
        gsap.to(entry.target, { x: 0, opacity: 1, duration: 0.8, ease: 'power4.out', clearProps: 'transform,opacity' });
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    items.forEach((item) => obs.observe(item));
  }
}


/* ── Contact Animations ─────────────────────────────────── */
function initContactAnimations() {
  const heading = document.querySelector('.contact__heading');
  if (!heading || reducedMotion || typeof gsap === 'undefined') return;

  const chars = heading.querySelectorAll('.word-inner');
  const contactRow = document.querySelector('.contact__row');

  if (typeof IntersectionObserver !== 'undefined') {
    if (chars.length) gsap.set(chars, { y: '110%' });
    if (contactRow) gsap.set(contactRow, { y: 40, opacity: 0 });
    const obs = new IntersectionObserver((entries) => {
      if (entries[0] && entries[0].isIntersecting) {
        obs.disconnect();
        if (chars.length) {
          gsap.to(chars, { y: '0%', duration: 1, ease: 'power4.out', stagger: 0.05 });
        }
        if (contactRow) {
          gsap.to(contactRow, { y: 0, opacity: 1, duration: 0.8, ease: 'power4.out', clearProps: 'transform,opacity' });
        }
      }
    }, { rootMargin: '0px 0px -12% 0px' });
    obs.observe(heading);
  }
}


/* ── Scroll Progress ────────────────────────────────────── */
function initScrollProgress() {
  const bar = document.querySelector('.scroll-progress__bar');
  if (!bar || typeof ScrollTrigger === 'undefined') return;

  ScrollTrigger.create({
    trigger: document.body,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => {
      document.documentElement.style.setProperty('--scroll-progress', self.progress);
    },
  });
}


/* ── Magnetic Buttons ───────────────────────────────────── */
let _magneticsInitialized = false;
function initMagneticButtons() {
  if (isMobile || reducedMotion || typeof gsap === 'undefined' || _magneticsInitialized) return;
  _magneticsInitialized = true;

  const magnetics = document.querySelectorAll('.magnetic-btn');

  magnetics.forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      if (isMobile) return;
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      gsap.to(btn, {
        x: x * 0.35,
        y: y * 0.35,
        duration: 0.4,
        ease: 'power2.out',
      });
    });

    btn.addEventListener('mouseleave', () => {
      gsap.to(btn, {
        x: 0,
        y: 0,
        duration: 0.6,
        ease: 'elastic.out(1, 0.5)',
      });
    });
  });
}


/* ── Section Reveals ────────────────────────────────────── */
function initSectionReveals() {
  if (reducedMotion || typeof gsap === 'undefined') {
    document.querySelectorAll('.reveal-up').forEach((el) => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    document.querySelectorAll('.reveal-line .line-inner').forEach((el) => {
      el.style.transform = 'none';
    });
    return;
  }

  if (typeof IntersectionObserver !== 'undefined') {
    const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_#';
    const revealObs = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        obs.unobserve(el);

        if (el.classList.contains('reveal-up')) {
          gsap.to(el, { y: 0, opacity: 1, duration: 0.8, ease: 'power4.out' });
        } else if (el.classList.contains('section-label')) {
          const rawText = el.dataset.rawLabel || el.textContent.trim();
          const match = rawText.match(/^\((\d+)\)\s*(.*)$/);
          gsap.fromTo(el, { x: -20, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6, ease: 'power3.out' });
          if (match) {
            const targetNum = parseInt(match[1], 10);
            const suffix = match[2];
            const durationMs = 460;
            const start = performance.now();
            function stepScramble(now) {
              const p = Math.min(1, (now - start) / durationMs);
              const curNum = String(Math.round(targetNum * p)).padStart(2, '0');
              const settled = Math.floor(p * suffix.length);
              let outSuffix = '';
              for (let i = 0; i < suffix.length; i++) {
                const ch = suffix[i];
                if (i < settled || ch === ' ' || ch === '—') outSuffix += ch;
                else outSuffix += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
              }
              el.textContent = '(' + curNum + ') ' + outSuffix;
              if (p < 1) requestAnimationFrame(stepScramble);
              else el.textContent = rawText;
            }
            requestAnimationFrame(stepScramble);
          }
        } else if (el.classList.contains('section')) {
          gsap.fromTo(el,
            { clipPath: 'inset(4% 0 0 0)' },
            { clipPath: 'inset(0% 0 0 0)', duration: 0.85, ease: 'expo.out', clearProps: 'clipPath' }
          );
        }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });

    document.querySelectorAll('.reveal-up').forEach((el) => revealObs.observe(el));
    document.querySelectorAll('.section-label').forEach((label) => {
      label.dataset.rawLabel = label.textContent.trim();
      revealObs.observe(label);
    });
    document.querySelectorAll('.section:not(.hero)').forEach((sec) => revealObs.observe(sec));
  } else {
    document.querySelectorAll('.reveal-up').forEach((el) => {
      gsap.set(el, { y: 0, opacity: 1 });
    });
  }
}


/* ── Ambient UI Sound Toggle (Web Audio clicks, muted default) ─ */
let _soundEnabled = false;
let _audioCtx = null;

function playUiClick(freq) {
  if (!_soundEnabled) return;
  try {
    if (!_audioCtx) {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      _audioCtx = new Ctx();
    }
    if (_audioCtx.state === 'suspended') _audioCtx.resume();
    var osc = _audioCtx.createOscillator();
    var gain = _audioCtx.createGain();
    var now = _audioCtx.currentTime;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq || 680, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.022);
    gain.gain.setValueAtTime(0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);
    osc.connect(gain);
    gain.connect(_audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.026);
  } catch (e) { /* audio blocked */ }
}

function initSoundToggle() {
  var btn = document.getElementById('nav-sound-btn');
  if (!btn) return;
  var labelEl = btn.querySelector('.nav__util-label');

  btn.addEventListener('click', function () {
    _soundEnabled = !_soundEnabled;
    btn.setAttribute('aria-pressed', _soundEnabled ? 'true' : 'false');
    if (labelEl) labelEl.textContent = _soundEnabled ? 'SFX: ON' : 'SFX: OFF';
    if (_soundEnabled) playUiClick(780);
  });

  document.addEventListener('click', function (e) {
    if (!_soundEnabled) return;
    if (e.target.closest('a, button, .work__item')) {
      playUiClick(580);
    }
  });
}


/* ── Command Palette (Cmd/Ctrl+K) ───────────────────────── */
function initCommandPalette() {
  var palette = document.getElementById('cmd-palette');
  var backdrop = document.getElementById('cmd-palette-backdrop');
  var input = document.getElementById('cmd-palette-input');
  var list = document.getElementById('cmd-palette-list');
  var openBtn = document.getElementById('nav-cmd-btn');
  var closeBtn = document.getElementById('cmd-palette-close');
  if (!palette || !input || !list) return;

  var isOpen = false;
  var selectedIdx = 0;
  var triggerEl = null;
  var filtered = [];

  function getCommands() {
    var cmds = [];
    if (content.nav) {
      content.nav.forEach(function (n) {
        cmds.push({
          label: 'Go to ' + n.label,
          group: 'Section',
          run: function () {
            var target = document.querySelector(n.href);
            if (target) {
              if (lenis) lenis.scrollTo(target, { duration: 1.0 });
              else target.scrollIntoView({ behavior: 'smooth' });
            }
          },
        });
      });
    }
    if (content.projects) {
      content.projects.forEach(function (p) {
        cmds.push({
          label: 'Inspect ' + p.title + ' — ' + p.category,
          group: 'Project',
          run: function () { openProjectDetail(p.id); },
        });
      });
    }
    cmds.push({
      label: 'Toggle UI Sound Effects',
      group: 'Action',
      run: function () {
        var sBtn = document.getElementById('nav-sound-btn');
        if (sBtn) sBtn.click();
      },
    });
    if (content.links && content.links.github) {
      cmds.push({
        label: 'Open GitHub Profile',
        group: 'Link',
        run: function () { window.open(content.links.github, '_blank', 'noopener,noreferrer'); },
      });
    }
    return cmds;
  }

  function renderList(query) {
    var q = (query || '').trim().toLowerCase();
    var all = getCommands();
    filtered = q
      ? all.filter(function (c) {
          return c.label.toLowerCase().indexOf(q) !== -1 || c.group.toLowerCase().indexOf(q) !== -1;
        })
      : all;
    selectedIdx = 0;

    if (!filtered.length) {
      list.innerHTML = '<li class="cmd-palette__empty">No matching commands.</li>';
      return;
    }

    list.innerHTML = '';
    filtered.forEach(function (cmd, idx) {
      var li = document.createElement('li');
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cmd-palette__item' + (idx === 0 ? ' is-selected' : '');
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
      btn.innerHTML = '<span>' + cmd.label + '</span><span class="cmd-palette__item-group">' + cmd.group + '</span>';
      btn.addEventListener('click', function () { execute(idx); });
      li.appendChild(btn);
      list.appendChild(li);
    });
  }

  function updateSelection() {
    var items = list.querySelectorAll('.cmd-palette__item');
    items.forEach(function (el, idx) {
      var sel = idx === selectedIdx;
      el.classList.toggle('is-selected', sel);
      el.setAttribute('aria-selected', sel ? 'true' : 'false');
      if (sel) el.scrollIntoView({ block: 'nearest' });
    });
  }

  function execute(idx) {
    var cmd = filtered[idx];
    closePalette(false);
    if (cmd && typeof cmd.run === 'function') cmd.run();
    playUiClick(820);
  }

  function openPalette() {
    if (isOpen) return;
    isOpen = true;
    triggerEl = document.activeElement;
    palette.hidden = false;
    input.value = '';
    renderList('');
    if (lenis) lenis.stop();
    var mainEl = document.getElementById('main-content');
    if (mainEl) mainEl.setAttribute('inert', '');
    setTimeout(function () { input.focus(); }, 20);
  }

  function closePalette(restoreFocus) {
    if (!isOpen) return;
    isOpen = false;
    palette.hidden = true;
    if (lenis) lenis.start();
    var mainEl = document.getElementById('main-content');
    if (mainEl) mainEl.removeAttribute('inert');
    if (restoreFocus !== false && triggerEl && typeof triggerEl.focus === 'function') {
      triggerEl.focus();
    }
  }

  if (openBtn) openBtn.addEventListener('click', openPalette);
  if (closeBtn) closeBtn.addEventListener('click', function () { closePalette(true); });
  if (backdrop) backdrop.addEventListener('click', function () { closePalette(true); });

  input.addEventListener('input', function () { renderList(input.value); });

  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (filtered.length) {
        selectedIdx = (selectedIdx + 1) % filtered.length;
        updateSelection();
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (filtered.length) {
        selectedIdx = (selectedIdx - 1 + filtered.length) % filtered.length;
        updateSelection();
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filtered.length) execute(selectedIdx);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closePalette(true);
    }
  });

  palette.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab' || !isOpen) return;
    var focusable = palette.querySelectorAll('input, button:not([disabled]), [tabindex]:not([tabindex="-1"])');
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  document.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (isOpen) closePalette(true);
      else openPalette();
    } else if (e.key === 'Escape' && isOpen) {
      closePalette(true);
    }
  });
}


/* ── Footer Clock (Indian Standard Time) ─────────────────── */
function initFooterClock() {
  const clockEl = document.querySelector('.footer__clock');
  if (!clockEl) return;

  function updateClock() {
    const now = new Date();
    const options = {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    };
    clockEl.textContent = now.toLocaleTimeString('en-IN', options) + ' IST';
  }

  updateClock();
  setInterval(updateClock, 1000);
}


/* ── Visibility & Resize Handlers ───────────────────────── */
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    stopCursorLoop();
    if (previewRafId) {
      cancelAnimationFrame(previewRafId);
      previewRafId = null;
    }
    if (window.HeroScene && typeof window.HeroScene.pause === 'function') {
      window.HeroScene.pause();
    }
    if (window.agentViz && typeof window.agentViz.pause === 'function') {
      window.agentViz.pause();
    }
  } else {
    if (window.HeroScene && typeof window.HeroScene.resume === 'function') {
      var heroEl = document.getElementById('hero');
      if (heroEl && heroEl.getBoundingClientRect().bottom > 0) {
        window.HeroScene.resume();
      }
    }
    if (window.agentViz && typeof window.agentViz.resume === 'function' && _activeSystemTab === 'cybersentinel') {
      var agentsEl = document.getElementById('agents');
      if (agentsEl) {
        var r = agentsEl.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) {
          window.agentViz.resume();
        }
      }
    }
  }
});

window.addEventListener('resize', () => {
  var wasMobile = isMobile;
  isMobile = computeIsMobile();
  if (wasMobile && !isMobile) {
    initCursor();
    initMagneticButtons();
  } else if (!wasMobile && isMobile) {
    stopCursorLoop();
    document.body.classList.remove('cursor-hover', 'cursor-project');
    var preview = document.querySelector('.work__preview');
    if (preview) preview.classList.remove('is-visible');
  }
  if (typeof ScrollTrigger !== 'undefined') {
    ScrollTrigger.refresh();
  }
});
