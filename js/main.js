/* Navigation drawer, progressive scroll choreography, and interactive motion enhancements */
(() => {
  const root = document.documentElement;
  const reducedMotionQuery = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;

  const prefersReducedMotion = () => Boolean(reducedMotionQuery && reducedMotionQuery.matches);
  const hasEnhancedMotion = () =>
    root.classList.contains('js') &&
    !prefersReducedMotion() &&
    'IntersectionObserver' in window;

  const initMobileMenu = () => {
    const openBtn = document.querySelector('[data-menu-open]');
    const drawer = document.querySelector('[data-mobile-drawer]');
    const closeBtn = document.querySelector('[data-menu-close]');
    if (!openBtn || !drawer || !closeBtn) return;

    const setOpen = (isOpen) => {
      drawer.hidden = !isOpen;
      drawer.classList.toggle('is-open', isOpen);
      openBtn.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
      if (isOpen) {
        closeBtn.focus();
      } else {
        openBtn.focus();
      }
    };

    openBtn.addEventListener('click', () => setOpen(true));
    closeBtn.addEventListener('click', () => setOpen(false));
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        drawer.hidden = true;
        drawer.classList.remove('is-open');
        openBtn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !drawer.hidden) setOpen(false);
    });
  };

  const initHeroPreview = () => {
    const rootPreview = document.querySelector('[data-hero-preview]');
    if (!rootPreview) return;

    const data = {
      'ros-2': {
        title: 'ROS 2 Robotics',
        desc: 'Autonomous robot navigation with nodes, topics, sensors and simulation.',
        meta: '8 weeks, Gazebo & Nav2, Hands-on hardware'
      },
      'ai': {
        title: 'Artificial Intelligence (AI)',
        desc: 'Train neural networks and deploy applied ML workflows from scratch.',
        meta: '8 weeks, Python & TensorFlow, Capstone project'
      },
      'drone': {
        title: 'Drone Technology',
        desc: 'Assemble frames, calibrate flight controllers and test aerial telemetry.',
        meta: '4 weeks, Flight controllers, Field calibration'
      }
    };

    const bodyEl = rootPreview.querySelector('.hero-preview__body');
    const titleEl = rootPreview.querySelector('[data-preview-title]');
    const descEl = rootPreview.querySelector('[data-preview-desc]');
    const metaEl = rootPreview.querySelector('[data-preview-meta]');
    const tabs = [...rootPreview.querySelectorAll('[data-preview-id]')];
    if (!tabs.length) return;

    let activeId =
      (tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0]).dataset.previewId;
    let switchTimer = null;

    const applyContent = (entry) => {
      if (titleEl) titleEl.textContent = entry.title;
      if (descEl) descEl.textContent = entry.desc;
      if (metaEl) metaEl.textContent = entry.meta;
    };

    const activateTab = (tab, moveFocus = false) => {
      const id = tab.dataset.previewId;
      const entry = data[id];
      if (!entry) return;

      tabs.forEach((t) => {
        const selected = t === tab;
        t.setAttribute('aria-selected', String(selected));
      });

      if (moveFocus) tab.focus();
      if (id === activeId) return;
      activeId = id;

      if (switchTimer) {
        clearTimeout(switchTimer);
        switchTimer = null;
      }

      if (!bodyEl || prefersReducedMotion()) {
        if (bodyEl) bodyEl.classList.remove('is-switching');
        applyContent(entry);
        return;
      }

      bodyEl.classList.add('is-switching');
      switchTimer = setTimeout(() => {
        applyContent(entry);
        requestAnimationFrame(() => {
          bodyEl.classList.remove('is-switching');
        });
        switchTimer = null;
      }, 110);
    };

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => activateTab(tab, false));
      tab.addEventListener('keydown', (e) => {
        let nextIdx = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          nextIdx = (idx + 1) % tabs.length;
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          nextIdx = (idx - 1 + tabs.length) % tabs.length;
        } else if (e.key === 'Home') {
          nextIdx = 0;
        } else if (e.key === 'End') {
          nextIdx = tabs.length - 1;
        }
        if (nextIdx !== null) {
          e.preventDefault();
          activateTab(tabs[nextIdx], true);
        }
      });
    });
  };

  const initAnchorScroll = () => {
    const header = document.querySelector('.site-header');

    const scrollToHash = (hash, push = false) => {
      if (!hash || hash === '#') return;
      const target = document.querySelector(hash);
      if (!target) return;

      const anchorEl =
        hash === '#main' ? target : (target.querySelector('h2, h1, .section-head') || target);
      const headerHeight = header ? header.getBoundingClientRect().height : 72;
      const offset = hash === '#main' ? 0 : headerHeight + 28;
      const top = Math.max(0, anchorEl.getBoundingClientRect().top + window.scrollY - offset);

      window.scrollTo({
        top,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth'
      });

      if (push && history.replaceState) {
        history.replaceState(null, '', hash);
      }
    };

    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', (e) => {
        const hash = link.getAttribute('href');
        if (!hash || hash === '#' || !document.querySelector(hash)) return;
        e.preventDefault();
        scrollToHash(hash, true);
      });
    });

    if (window.location.hash && document.querySelector(window.location.hash)) {
      setTimeout(() => scrollToHash(window.location.hash, false), 60);
    }
  };

  const initHeaderScroll = () => {
    const header = document.querySelector('.site-header');
    if (!header) return;

    let ticking = false;
    const update = () => {
      ticking = false;
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };

    update();
    window.addEventListener(
      'scroll',
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(update);
      },
      { passive: true }
    );
  };

  const initActiveNav = () => {
    const navLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
    if (!navLinks.length) return;

    const pairs = navLinks
      .map((link) => {
        const hash = link.getAttribute('href');
        const section = hash && hash.length > 1 ? document.querySelector(hash) : null;
        return section ? { link, section, id: section.id } : null;
      })
      .filter(Boolean);

    if (!pairs.length) return;

    const setActive = (activeId) => {
      pairs.forEach(({ link, id }) => {
        const isCurrent = Boolean(activeId && id === activeId);
        link.classList.toggle('is-active', isCurrent);
        if (isCurrent) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    };

    if (!('IntersectionObserver' in window)) return;

    const visibleIds = new Set();
    const syncActive = () => {
      if (window.scrollY < 100) {
        setActive(null);
        return;
      }
      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
      if (nearBottom) {
        const lastVisible = [...pairs].reverse().find(({ id }) => visibleIds.has(id));
        if (lastVisible) {
          setActive(lastVisible.id);
          return;
        }
      }
      const firstVisible = pairs.find(({ id }) => visibleIds.has(id));
      if (firstVisible) {
        setActive(firstVisible.id);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            visibleIds.add(entry.target.id);
          } else {
            visibleIds.delete(entry.target.id);
          }
        });
        syncActive();
      },
      {
        rootMargin: '-22% 0px -58% 0px',
        threshold: 0
      }
    );

    pairs.forEach(({ section }) => observer.observe(section));
    window.addEventListener('scroll', () => {
      if (window.scrollY < 100) setActive(null);
    }, { passive: true });
  };

  const initScrollReveals = () => {
    const tagGroup = (elements, staggerCap = 6, mode = '') => {
      elements.forEach((el, idx) => {
        if (!el) return;
        if (!el.hasAttribute('data-reveal')) {
          el.setAttribute('data-reveal', mode);
        }
        if (!el.style.getPropertyValue('--reveal-i')) {
          const index = staggerCap > 0 ? idx % staggerCap : idx;
          el.style.setProperty('--reveal-i', String(index));
        }
      });
    };

    const tagAllTargets = () => {
      tagGroup([
        document.querySelector('.hero__header'),
        document.querySelector('.hero-preview')
      ], 0);
      tagGroup([document.querySelector('.hero-bento__stage')], 0, 'scale');
      const heroStage = document.querySelector('.hero-bento__stage');
      if (heroStage) heroStage.style.setProperty('--reveal-i', '1');
      const heroPreview = document.querySelector('.hero-preview');
      if (heroPreview) heroPreview.style.setProperty('--reveal-i', '2');

      tagGroup([...document.querySelectorAll('.section-head, .faq-layout > div:first-child')], 1);
      tagGroup([document.querySelector('.about-bento__prose')], 0);
      tagGroup([document.querySelector('.about-bento__media')], 0, 'scale');
      const aboutMedia = document.querySelector('.about-bento__media');
      if (aboutMedia) aboutMedia.style.setProperty('--reveal-i', '1');

      tagGroup([...document.querySelectorAll('.stats > div')], 0);
      document.querySelectorAll('.audience-grid').forEach((grid) => {
        tagGroup([...grid.querySelectorAll('.audience-tile')], 0);
      });
      tagGroup([...document.querySelectorAll('.audience-media')], 1, 'scale');
      tagGroup([...document.querySelectorAll('.workflow-list > li')], 0);
      tagGroup([...document.querySelectorAll('.stack-item')], 6);
      tagGroup([...document.querySelectorAll('.faq-item')], 0);
      tagGroup([
        document.querySelector('.contact-info'),
        document.querySelector('.enquiry-panel')
      ], 0);
      tagGroup([...document.querySelectorAll('[data-course-grid] .course-card')], 3);
    };

    const revealAllNow = (scope = document) => {
      scope.querySelectorAll('[data-reveal]').forEach((el) => {
        el.classList.add('is-revealed');
      });
    };

    tagAllTargets();

    if (!hasEnhancedMotion()) {
      revealAllNow();
      window.initCourseReveals = (container = document) => {
        tagGroup([...container.querySelectorAll('.course-card')], 3);
        revealAllNow(container);
      };
      return;
    }

    const observed = new WeakSet();

    const isInOrAboveViewport = (el) => {
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return false;
      return rect.top <= window.innerHeight * 0.98;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.05,
        rootMargin: '0px 0px -24px 0px'
      }
    );

    const revealEl = (el) => {
      el.classList.add('is-revealed');
      observer.unobserve(el);
    };

    const registerElements = (elements, useDoubleRaf = false) => {
      const immediate = [];
      elements.forEach((el) => {
        if (!el || el.classList.contains('is-revealed')) return;
        if (isInOrAboveViewport(el)) {
          immediate.push(el);
        } else if (!observed.has(el)) {
          observed.add(el);
          observer.observe(el);
        }
      });

      if (!immediate.length) return;
      const flush = () => immediate.forEach((el) => revealEl(el));
      if (useDoubleRaf) {
        requestAnimationFrame(() => requestAnimationFrame(flush));
      } else {
        requestAnimationFrame(flush);
      }
    };

    const revealVisibleFallback = () => {
      document.querySelectorAll('[data-reveal]:not(.is-revealed)').forEach((el) => {
        if (isInOrAboveViewport(el)) {
          revealEl(el);
        }
      });
    };

    registerElements([...document.querySelectorAll('[data-reveal]')], false);

    // Expose course reveal helper and also watch [data-course-grid] mutations
    const registerCourseGrid = (container = document) => {
      const cards = [...container.querySelectorAll('.course-card')];
      if (!cards.length) return;
      tagGroup(cards, 3);
      if (!hasEnhancedMotion()) {
        cards.forEach((card) => revealEl(card));
        return;
      }
      registerElements(cards, true);
    };

    window.initCourseReveals = registerCourseGrid;

    const courseGrid = document.querySelector('[data-course-grid]');
    if (courseGrid && 'MutationObserver' in window) {
      const gridObserver = new MutationObserver(() => {
        registerCourseGrid(courseGrid);
      });
      gridObserver.observe(courseGrid, { childList: true });
    }

    // Reveal newly shown audience panels cleanly when switching tabs
    document.querySelectorAll('[data-audience-switch] .audience-panel').forEach((panel) => {
      if (!('MutationObserver' in window)) return;
      const panelObserver = new MutationObserver(() => {
        if (!panel.hidden) {
          registerElements([...panel.querySelectorAll('[data-reveal]')], true);
        }
      });
      panelObserver.observe(panel, { attributes: true, attributeFilter: ['hidden'] });
    });

    let scrollPending = false;
    const scheduleViewportCheck = () => {
      if (scrollPending) return;
      scrollPending = true;
      requestAnimationFrame(() => {
        scrollPending = false;
        revealVisibleFallback();
      });
    };

    window.addEventListener('scroll', scheduleViewportCheck, { passive: true });
    window.addEventListener('resize', scheduleViewportCheck, { passive: true });
    window.addEventListener('hashchange', scheduleViewportCheck);

    // Safety nets so nothing can remain stuck invisible
    setTimeout(revealVisibleFallback, 450);
    setTimeout(() => {
      document.querySelectorAll('[data-reveal]:not(.is-revealed)').forEach((el) => {
        if (!el.closest('[hidden]')) {
          revealEl(el);
        }
      });
    }, 4500);

    if (reducedMotionQuery && typeof reducedMotionQuery.addEventListener === 'function') {
      reducedMotionQuery.addEventListener('change', (e) => {
        if (e.matches) {
          document.querySelectorAll('[data-reveal]:not(.is-revealed)').forEach((el) => {
            revealEl(el);
          });
        }
      });
    }
  };

  const initStatCounters = () => {
    const statEls = [...document.querySelectorAll('.stats__val')];
    if (!statEls.length || !hasEnhancedMotion()) return;

    const targets = statEls
      .map((el) => {
        const raw = el.textContent.trim();
        const match = /^(\d+)(\+?)$/.exec(raw);
        if (!match) return null;
        return {
          el,
          raw,
          value: Number(match[1]),
          suffix: match[2] || ''
        };
      })
      .filter(Boolean);

    if (!targets.length) return;

    const statsContainer = document.querySelector('.stats');
    if (!statsContainer) return;

    let started = false;
    const runCounters = () => {
      if (started) return;
      started = true;

      if (prefersReducedMotion()) {
        targets.forEach((item) => {
          item.el.textContent = item.raw;
        });
        return;
      }

      const duration = 850;
      const startTime = performance.now();

      const step = (now) => {
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        targets.forEach((item) => {
          if (progress >= 1) {
            item.el.textContent = item.raw;
          } else {
            const current = Math.max(1, Math.round(item.value * eased));
            item.el.textContent = String(current) + item.suffix;
          }
        });
        if (progress < 1) {
          requestAnimationFrame(step);
        }
      };

      requestAnimationFrame(step);
    };

    const rect = statsContainer.getBoundingClientRect();
    if (rect.bottom < 0) {
      // Already scrolled past above viewport; keep exact values immediately.
      return;
    }
    if (rect.top <= window.innerHeight * 0.95) {
      runCounters();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight)) {
          observer.disconnect();
          runCounters();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(statsContainer);
  };

  window.addEventListener('DOMContentLoaded', () => {
    initMobileMenu();
    initHeroPreview();
    initAnchorScroll();
    initHeaderScroll();
    initActiveNav();
    initScrollReveals();
    initStatCounters();
  });
})();
