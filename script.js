
/* ==========================================================================
   Modern Portfolio Interactive Scripts - Md. Nafis Hasan Rakib
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    /* --- 0A. Optical Liquid Glass Refraction Map Generator (only when glass-effect.css is active) --- */
    function initLiquidRefractionMaps() {
        const glassActive = getComputedStyle(document.documentElement).getPropertyValue('--glass-layer-active').trim() === '1';
        if (!glassActive) return;

        const navImg = document.getElementById('refractMapNav');
        const pillImg = document.getElementById('refractMapPill');
        const cardImg = document.getElementById('refractMapCard');
        const orbImg = document.getElementById('refractMapOrb');
        if (!navImg && !pillImg && !cardImg && !orbImg) return;

        const buildBezelMap = (w, h, radius, bezel, power) => {
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            if (!ctx) return '';

            const img = ctx.createImageData(w, h);
            const data = img.data;
            const hx = w / 2;
            const hy = h / 2;
            const r = Math.min(radius, hx, hy);

            for (let y = 0; y < h; y++) {
                const sy = y - hy;
                const qy = Math.abs(sy) - (hy - r);
                for (let x = 0; x < w; x++) {
                    const sx = x - hx;
                    const qx = Math.abs(sx) - (hx - r);
                    const distIn = -(Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r);

                    let nx = 0;
                    let ny = 0;
                    let str = 0;

                    if (distIn >= 0 && distIn < bezel) {
                        const t = 1 - distIn / bezel;
                        str = Math.pow(Math.sin(t * Math.PI * 0.5), power);
                        if (qx > 0 && qy > 0) {
                            const len = Math.hypot(qx, qy) || 1;
                            nx = (Math.sign(sx) * qx) / len;
                            ny = (Math.sign(sy) * qy) / len;
                        } else if (qx > qy) {
                            nx = Math.sign(sx);
                        } else {
                            ny = Math.sign(sy);
                        }
                    }

                    const idx = (y * w + x) * 4;
                    data[idx] = Math.round(128 - nx * str * 126);
                    data[idx + 1] = Math.round(128 - ny * str * 126);
                    data[idx + 2] = 128;
                    data[idx + 3] = 255;
                }
            }

            ctx.putImageData(img, 0, 0);
            return canvas.toDataURL('image/png');
        };

        try {
            if (navImg) navImg.setAttribute('href', buildBezelMap(512, 76, 38, 22, 1.35));
            if (pillImg) pillImg.setAttribute('href', buildBezelMap(220, 56, 28, 18, 1.4));
            if (cardImg) cardImg.setAttribute('href', buildBezelMap(360, 240, 20, 28, 1.4));
            if (orbImg) orbImg.setAttribute('href', buildBezelMap(96, 96, 48, 24, 1.45));
        } catch (err) {
            // Non-blocking fallback when canvas SVG filters are restricted
        }
    }
    initLiquidRefractionMaps();

    /* --- 0. Interactive Cosmic Starfield Canvas Engine --- */
    function initCosmicStarfield() {
        const canvas = document.getElementById('starfieldCanvas');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        let width = 0;
        let height = 0;
        let dpr = 1;
        let stars = [];
        let mouseX = 0;
        let mouseY = 0;
        let targetX = 0;
        let targetY = 0;

        const isMobile = window.matchMedia('(max-width: 768px)').matches;
        const starCount = isMobile ? 180 : 380;

        const glowSprite = document.createElement('canvas');
        glowSprite.width = 32;
        glowSprite.height = 32;
        const glowCtx = glowSprite.getContext('2d');
        if (glowCtx) {
            const g = glowCtx.createRadialGradient(16, 16, 0, 16, 16, 16);
            g.addColorStop(0, 'rgba(255, 255, 255, 1)');
            g.addColorStop(0.4, 'rgba(180, 220, 255, 0.6)');
            g.addColorStop(1, 'rgba(180, 220, 255, 0)');
            glowCtx.fillStyle = g;
            glowCtx.fillRect(0, 0, 32, 32);
        }

        let starRafId = 0;

        function resize() {
            width = window.innerWidth;
            height = window.innerHeight;
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = width * dpr;
            canvas.height = height * dpr;
            canvas.style.width = width + 'px';
            canvas.style.height = height + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        function createStars() {
            stars = [];
            for (let i = 0; i < starCount; i++) {
                const z = Math.random() * 0.85 + 0.15;
                stars.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    z: z,
                    radius: (Math.random() * 1.4 + 0.6) * z,
                    baseAlpha: Math.random() * 0.55 + 0.35,
                    twinkleSpeed: Math.random() * 0.03 + 0.015,
                    twinklePhase: Math.random() * Math.PI * 2,
                    speedY: (Math.random() * 0.25 + 0.12) * z
                });
            }
        }

        let resizeTimer = 0;
        let prevW = window.innerWidth;
        let prevH = window.innerHeight;
        const reducedMotionStar = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                const nextW = window.innerWidth;
                const nextH = window.innerHeight;
                if (Math.abs(nextW - prevW) > 2 || Math.abs(nextH - prevH) > 120) {
                    prevW = nextW;
                    prevH = nextH;
                    resize();
                    createStars();
                    if (reducedMotionStar) render(true);
                }
            }, 120);
        }, { passive: true });

        window.addEventListener('mousemove', e => {
            if (!width || !height) return;
            const centerX = width / 2;
            const centerY = height / 2;
            mouseX = (e.clientX - centerX) / centerX;
            mouseY = (e.clientY - centerY) / centerY;
        }, { passive: true });

        function render(singleFrameOnly = false) {
            starRafId = 0;
            if (document.hidden && !singleFrameOnly) return;

            targetX += (mouseX - targetX) * 0.04;
            targetY += (mouseY - targetY) * 0.04;

            ctx.clearRect(0, 0, width, height);

            for (let i = 0; i < stars.length; i++) {
                const star = stars[i];

                if (!singleFrameOnly) {
                    star.y -= star.speedY;
                    if (star.y < 0) {
                        star.y = height;
                        star.x = Math.random() * width;
                    }
                    star.twinklePhase += star.twinkleSpeed;
                }
                const twinkle = Math.sin(star.twinklePhase) * 0.35;
                const alpha = Math.max(0.1, Math.min(1, star.baseAlpha + twinkle));

                const offsetX = targetX * star.z * 28;
                const offsetY = targetY * star.z * 28;

                const renderX = star.x + offsetX;
                const renderY = star.y + offsetY;

                if (star.radius > 1.2) {
                    const size = star.radius * 4.8;
                    ctx.globalAlpha = alpha;
                    ctx.drawImage(glowSprite, renderX - size * 0.5, renderY - size * 0.5, size, size);
                } else {
                    ctx.globalAlpha = alpha;
                    ctx.fillStyle = '#ebf5ff';
                    ctx.beginPath();
                    ctx.arc(renderX, renderY, star.radius, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
            ctx.globalAlpha = 1;

            if (!singleFrameOnly && !reducedMotionStar) {
                starRafId = requestAnimationFrame(() => render(false));
            }
        }

        document.addEventListener('visibilitychange', () => {
            if (!document.hidden && !starRafId && !reducedMotionStar) {
                starRafId = requestAnimationFrame(() => render(false));
            }
        });

        resize();
        createStars();
        if (reducedMotionStar) {
            render(true);
        } else {
            starRafId = requestAnimationFrame(() => render(false));
        }
    }

    initCosmicStarfield();


    /* --- 1. Dynamic Role Typing Effect --- */
    const typingTextElement = document.getElementById('typingText');

    const roles = [
        'Cybersecurity & Network Engineer',
        'Network Routing & Switching Specialist',
        'Active Directory Security Specialist',
        'Jr. Penetration Tester',
        'Wireshark Packet & Protocol Analyst'
    ];

    let roleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typingSpeed = 45;

    function typeEffect() {
        const currentRole = roles[roleIndex];

        if (isDeleting) {
            typingTextElement.textContent =
                currentRole.substring(0, charIndex - 1);
            charIndex--;
            typingSpeed = 22;
        } else {
            typingTextElement.textContent =
                currentRole.substring(0, charIndex + 1);
            charIndex++;
            typingSpeed = 45;
        }

        if (!isDeleting && charIndex === currentRole.length) {
            isDeleting = true;
            typingSpeed = 1300;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            roleIndex = (roleIndex + 1) % roles.length;
            typingSpeed = 260;
        }

        setTimeout(typeEffect, typingSpeed);
    }

    if (typingTextElement) {
        typeEffect();
    }

    /* --- 2. Header Scroll Effect & V20 Liquid Glass Navigation Tabs --- */
    const header = id('header');
    const primaryNav = id('primaryNav') || document.querySelector('.navigation');
    const activePill = id('navActivePill');
    const hoverPill = id('navHoverPill');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section[id]');
    const backToTopBtn = id('backToTop');

    let clickedTargetId = null;
    let clickedLockTimer = 0;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const createPillController = (pillEl, { stiffness = 320, damping = 33 } = {}) => {
        const state = {
            targetEl: null,
            curX: 0,
            curW: 0,
            velX: 0,
            velW: 0,
            hasInit: false,
            rafId: null,
            lastTime: 0,
            activeUntil: 0
        };

        const measure = (linkEl) => {
            if (!pillEl || !linkEl || !primaryNav) return null;
            const navRect = primaryNav.getBoundingClientRect();
            const linkRect = linkEl.getBoundingClientRect();
            if (navRect.width === 0 || linkRect.width === 0) return null;
            return { x: linkRect.left - navRect.left, width: linkRect.width };
        };

        const apply = (x, width) => {
            if (!pillEl) return;
            pillEl.style.width = `${Math.max(24, width).toFixed(2)}px`;
            pillEl.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
        };

        const tick = (now) => {
            const target = measure(state.targetEl);
            if (!target) {
                state.rafId = null;
                return;
            }
            const dt = Math.min(Math.max((now - state.lastTime) / 1000, 0.004), 0.04);
            state.lastTime = now;

            const ax = stiffness * (target.x - state.curX) - damping * state.velX;
            const aw = stiffness * (target.width - state.curW) - damping * state.velW;
            state.velX += ax * dt;
            state.velW += aw * dt;
            state.curX += state.velX * dt;
            state.curW += state.velW * dt;

            apply(state.curX, state.curW);

            const unsettled =
                now < state.activeUntil ||
                Math.abs(target.x - state.curX) > 0.12 ||
                Math.abs(target.width - state.curW) > 0.12 ||
                Math.abs(state.velX) > 0.4 ||
                Math.abs(state.velW) > 0.4;

            if (unsettled) {
                state.rafId = requestAnimationFrame(tick);
            } else {
                state.curX = target.x;
                state.curW = target.width;
                state.velX = 0;
                state.velW = 0;
                apply(state.curX, state.curW);
                state.rafId = null;
            }
        };

        return {
            track(linkEl, { immediate = false, durationMs = 460 } = {}) {
                if (!linkEl || !pillEl) return;
                state.targetEl = linkEl;
                const m = measure(linkEl);
                if (!m) return;

                if (immediate || prefersReducedMotion.matches || !state.hasInit) {
                    if (state.rafId) {
                        cancelAnimationFrame(state.rafId);
                        state.rafId = null;
                    }
                    state.curX = m.x;
                    state.curW = m.width;
                    state.velX = 0;
                    state.velW = 0;
                    state.hasInit = true;
                    apply(state.curX, state.curW);
                    return;
                }

                state.activeUntil = Math.max(state.activeUntil, performance.now() + durationMs);
                if (!state.rafId) {
                    state.lastTime = performance.now();
                    state.rafId = requestAnimationFrame(tick);
                }
            }
        };
    };

    const activePillCtrl = createPillController(activePill, { stiffness: 320, damping: 33 });
    const hoverPillCtrl = createPillController(hoverPill, { stiffness: 380, damping: 36 });

    const setActiveNavLink = (targetHref, { immediate = false } = {}) => {
        let matchedLink = null;
        navLinks.forEach(link => {
            const isMatch = link.getAttribute('href') === targetHref;
            link.classList.toggle('active', isMatch);
            if (isMatch) {
                link.setAttribute('aria-current', 'location');
                matchedLink = link;
            } else {
                link.removeAttribute('aria-current');
            }
        });
        if (matchedLink && activePill) {
            activePillCtrl.track(matchedLink, { immediate, durationMs: 480 });
            activePill.classList.add('is-ready');
        }
    };

    const syncActiveOnSiblingShift = (durationMs = 420) => {
        const currentActive = primaryNav?.querySelector('.nav-link.active') || navLinks[0];
        if (currentActive) activePillCtrl.track(currentActive, { durationMs });
    };

    if (primaryNav && activePill && navLinks.length) {
        primaryNav.classList.add('has-pill-js');
        const initialActive = primaryNav.querySelector('.nav-link.active') || navLinks[0];
        if (initialActive) {
            setActiveNavLink(initialActive.getAttribute('href'), { immediate: true });
        }

        // Hover frosted spotlight pill
        if (hoverPill) {
            const showHoverOn = (link) => {
                if (link.classList.contains('active')) {
                    hoverPill.classList.remove('is-visible');
                    syncActiveOnSiblingShift(400);
                    return;
                }
                const wasVisible = hoverPill.classList.contains('is-visible');
                if (!wasVisible) {
                    hoverPillCtrl.track(link, { immediate: true });
                    hoverPill.classList.add('is-visible');
                }
                hoverPillCtrl.track(link, { durationMs: 400 });
                syncActiveOnSiblingShift(400);
            };

            navLinks.forEach(link => {
                link.addEventListener('pointerenter', () => showHoverOn(link));
                link.addEventListener('focus', () => showHoverOn(link));
            });

            primaryNav.addEventListener('pointerleave', () => {
                hoverPill.classList.remove('is-visible');
                syncActiveOnSiblingShift(400);
            });

            primaryNav.addEventListener('focusout', (e) => {
                if (!e.relatedTarget || !primaryNav.contains(e.relatedTarget)) {
                    hoverPill.classList.remove('is-visible');
                    syncActiveOnSiblingShift(400);
                }
            });
        }

        // Immediate spring slide on nav link click without intermediate scrollspy flicker
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                const href = link.getAttribute('href');
                if (!href || !href.startsWith('#')) return;
                clickedTargetId = href;
                clearTimeout(clickedLockTimer);
                if (hoverPill) hoverPill.classList.remove('is-visible');
                setActiveNavLink(href);
                clickedLockTimer = setTimeout(() => {
                    clickedTargetId = null;
                }, 750);
            });
        });

        const snapActivePill = () => {
            const currentActive = primaryNav.querySelector('.nav-link.active') || navLinks[0];
            if (currentActive) activePillCtrl.track(currentActive, { immediate: true });
        };

        if (window.ResizeObserver) {
            new ResizeObserver(() => syncActiveOnSiblingShift(300)).observe(primaryNav);
        }
        window.addEventListener('resize', snapActivePill);
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(snapActivePill);
        }
    }

    let cachedSectionBounds = [];
    let cachedDocHeight = 0;

    const refreshSectionBounds = () => {
        cachedDocHeight = document.documentElement.scrollHeight;
        cachedSectionBounds = Array.from(sections).map(current => {
            const top = current.offsetTop - 130;
            return {
                href: `#${current.getAttribute('id')}`,
                top,
                bottom: top + current.offsetHeight
            };
        });
    };

    const updateNavOnScroll = () => {
        const scrollY = window.scrollY;

        if (header) {
            header.classList.toggle('scrolled', scrollY > 50);
        }

        if (backToTopBtn) {
            backToTopBtn.classList.toggle('visible', scrollY > 400);
        }

        if (clickedTargetId) return;

        if (!cachedSectionBounds.length) refreshSectionBounds();

        let activeHref = '#main';
        if (window.innerHeight + scrollY >= cachedDocHeight - 40) {
            activeHref = '#contact';
        } else {
            for (let i = 0; i < cachedSectionBounds.length; i++) {
                const sec = cachedSectionBounds[i];
                if (scrollY >= sec.top && scrollY < sec.bottom) {
                    activeHref = sec.href;
                }
            }
        }

        const currentActive = primaryNav?.querySelector('.nav-link.active');
        if (!currentActive || currentActive.getAttribute('href') !== activeHref) {
            setActiveNavLink(activeHref);
        }
    };

    let scrollTickPending = false;
    const onScrollThrottled = () => {
        if (scrollTickPending) return;
        scrollTickPending = true;
        requestAnimationFrame(() => {
            scrollTickPending = false;
            updateNavOnScroll();
        });
    };

    refreshSectionBounds();
    window.addEventListener('resize', refreshSectionBounds, { passive: true });
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(refreshSectionBounds);
    }
    window.addEventListener('scroll', onScrollThrottled, { passive: true });
    updateNavOnScroll();

    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    /* --- 3. Mobile Navigation Drawer --- */
    const mobileToggle = id('mobileToggle');
    const mobileDrawer = id('mobileDrawer');
    const drawerClose = id('drawerClose');
    const drawerBackdrop = id('drawerBackdrop');
    const drawerLinks = document.querySelectorAll('.drawer-link, .mobile-drawer .btn');

    if (mobileToggle && mobileDrawer) {
        const openMenu = () => {
            mobileDrawer.inert = false;
            mobileDrawer.classList.add('active');
            mobileToggle.setAttribute('aria-expanded', 'true');
            if (drawerBackdrop) {
                drawerBackdrop.hidden = false;
                requestAnimationFrame(() => drawerBackdrop.classList.add('active'));
            }
            document.body.style.overflow = 'hidden';
            if (drawerClose) drawerClose.focus();
        };

        const closeMenu = (restoreFocus = false) => {
            mobileDrawer.classList.remove('active');
            mobileDrawer.inert = true;
            mobileToggle.setAttribute('aria-expanded', 'false');
            if (drawerBackdrop) {
                drawerBackdrop.classList.remove('active');
                setTimeout(() => {
                    if (!mobileDrawer.classList.contains('active')) {
                        drawerBackdrop.hidden = true;
                    }
                }, 300);
            }
            document.body.style.overflow = '';
            if (restoreFocus && typeof mobileToggle.focus === 'function') {
                mobileToggle.focus();
            }
        };

        mobileToggle.addEventListener('click', () => {
            if (mobileDrawer.classList.contains('active')) closeMenu(true);
            else openMenu();
        });

        if (drawerClose) {
            drawerClose.addEventListener('click', () => closeMenu(true));
        }

        if (drawerBackdrop) {
            drawerBackdrop.addEventListener('click', () => closeMenu(true));
        }

        drawerLinks.forEach(link => {
            link.addEventListener('click', () => closeMenu(false));
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && mobileDrawer.classList.contains('active')) {
                closeMenu(true);
            }
        });
    }

    /* --- 4. Animated Number Counters --- */
    const statNumbers = document.querySelectorAll('.stat-number');
    let hasAnimatedStats = false;

    function animateStats() {
        statNumbers.forEach(stat => {
            const target = parseInt(
                stat.getAttribute('data-target'),
                10
            );

            const suffix = stat.getAttribute('data-suffix') || '';
            const duration = 2000;
            const stepTime = 30;
            const steps = duration / stepTime;
            const increment = target / steps;

            let current = 0;

            const timer = setInterval(() => {
                current += increment;

                if (current >= target) {
                    stat.textContent = target + suffix;
                    clearInterval(timer);
                } else {
                    stat.textContent = Math.floor(current) + suffix;
                }
            }, stepTime);
        });
    }

    const statsSection = document.querySelector('.stats-grid');

    if (statsSection) {
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !hasAnimatedStats) {
                    animateStats();
                    hasAnimatedStats = true;
                }
            });
        }, { threshold: 0.5 });

        observer.observe(statsSection);
    }

    /* --- 5. Interactive Mouse Spotlight Effect --- */
    const glassCards = document.querySelectorAll('.glass-card');

    glassCards.forEach(card => {
        card.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
        });
    });

    /* --- 6. Web3Forms Contact Form Handler & 3D Origami Plane Flight --- */
    const contactForm = id('contactForm');

    if (contactForm) {
        const statusBox = id('formStatus');
        const submitBtn = id('transmitBtn') || contactForm.querySelector('button[type="submit"]');
        const seat = id('transmitSeat');
        const planeSvg = id('transmitPlaneSvg');
        const clipRect = id('plumeClipRect');
        const meshGroup = id('plumeMesh');
        const trailPath = id('plumeTrail');
        const facets = [
            id('plumeFacet0'),
            id('plumeFacet1'),
            id('plumeFacet2'),
            id('plumeFacet3')
        ].filter(Boolean);

        const reducedMotionQuery = window.matchMedia
            ? window.matchMedia('(prefers-reduced-motion: reduce)')
            : null;

        let isSubmitting = false;
        let activeRafId = 0;

        // 3D math helpers for the 4-facet origami mesh
        const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
        const cross3 = (a, b) => [
            a[1] * b[2] - a[2] * b[1],
            a[2] * b[0] - a[0] * b[2],
            a[0] * b[1] - a[1] * b[0]
        ];
        const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
        const norm3 = (v) => {
            const len = Math.hypot(v[0], v[1], v[2]) || 1;
            return [v[0] / len, v[1] / len, v[2] / len];
        };
        const lerp = (a, b, t) => a + (b - a) * t;
        const lerp3 = (a, b, t) => [
            lerp(a[0], b[0], t),
            lerp(a[1], b[1], t),
            lerp(a[2], b[2], t)
        ];
        const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
        const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
        const easeInOutSine = (t) => -(Math.cos(Math.PI * clamp(t, 0, 1)) - 1) / 2;

        const rotateEuler = (v, rxDeg, ryDeg, rzDeg) => {
            const d2r = Math.PI / 180;
            const cx = Math.cos(rxDeg * d2r), sx = Math.sin(rxDeg * d2r);
            const cy = Math.cos(ryDeg * d2r), sy = Math.sin(ryDeg * d2r);
            const cz = Math.cos(rzDeg * d2r), sz = Math.sin(rzDeg * d2r);

            // Roll around X (nose-to-tail axis)
            const y1 = v[1] * cx - v[2] * sx;
            const z1 = v[1] * sx + v[2] * cx;
            // Pitch around Y
            const x2 = v[0] * cy + z1 * sy;
            const z2 = -v[0] * sy + z1 * cy;
            // Heading yaw around Z (screen plane)
            const x3 = x2 * cz - y1 * sz;
            const y3 = x2 * sz + y1 * cz;
            return [x3, y3, z2];
        };

        // Light vector angled from upper-left front for crisp multi-facet origami shading
        const LIGHT_DIR = norm3([-0.55, -0.70, 0.45]);
        const COLOR_DARK = [90, 138, 8];    // #5a8a08 shaded inner fold
        const COLOR_MID  = [214, 255, 61];  // #d6ff3d signature acid lime
        const COLOR_LIT  = [240, 255, 130]; // #f0ff82 bright upper wing

        const mixRgbString = (shadeT, blendFromFlat) => {
            const c = shadeT < 0.5
                ? lerp3(COLOR_DARK, COLOR_MID, shadeT * 2)
                : lerp3(COLOR_MID, COLOR_LIT, (shadeT - 0.5) * 2);
            const finalC = lerp3(COLOR_MID, c, blendFromFlat);
            return `rgb(${Math.round(finalC[0])}, ${Math.round(finalC[1])}, ${Math.round(finalC[2])})`;
        };

        // Canonical 3D origami dart vertices (+X nose, +Z upper deck toward camera)
        const CANON_PLANE = {
            N:  [ 34,   0,   2],
            WL: [-22, -23,   7],
            LF: [-14,  -6,   5],
            K:  [-22,   0, -10],
            RF: [-14,   6,   5],
            WR: [-22,  23,   7]
        };

        const runTransmitFlightAnimation = () => new Promise((resolve) => {
            if (!seat || !planeSvg || !meshGroup || facets.length < 4) {
                resolve();
                return;
            }

            if (activeRafId) {
                cancelAnimationFrame(activeRafId);
                activeRafId = 0;
            }

            // Respect reduced-motion accessibility preference
            if (reducedMotionQuery && reducedMotionQuery.matches) {
                seat.classList.add('is-animating');
                planeSvg.style.opacity = '0';
                setTimeout(() => resolve(), 280);
                return;
            }

            const btnRect = submitBtn.getBoundingClientRect();
            const W = Math.max(btnRect.width, 220);
            const H = Math.max(btnRect.height, 44);
            const hw = W / 2;
            const hh = H / 2;

            // Update pill clip rect dynamically to current button dimensions
            if (clipRect) {
                clipRect.setAttribute('x', String(-hw));
                clipRect.setAttribute('y', String(-hh));
                clipRect.setAttribute('width', String(W));
                clipRect.setAttribute('height', String(H));
                clipRect.setAttribute('rx', String(hh));
                clipRect.setAttribute('ry', String(hh));
            }
            meshGroup.setAttribute('clip-path', 'url(#plumeSeatClip)');

            // Resting 6-vertex partition tiling the full button rectangle with zero overlap
            const FLAT_RECT = {
                N:  [ hw, -hh, 0],
                WL: [-hw, -hh, 0],
                LF: [-hw,   0, 0],
                K:  [-hw,  hh, 0],
                RF: [  0,  hh, 0],
                WR: [ hw,  hh, 0]
            };

            const flyDistX = Math.min(340, Math.max(210, window.innerWidth * 0.28));
            const flyDistY = flyDistX * 0.62;
            const TOTAL_MS = 1680;
            const FOCAL = 420;
            const startTime = performance.now();

            seat.classList.remove('is-sent');
            seat.classList.add('is-animating');
            planeSvg.style.opacity = '1';
            if (trailPath) {
                trailPath.setAttribute('d', '');
                trailPath.style.opacity = '0';
            }

            const step = (now) => {
                const elapsed = now - startTime;
                const u = clamp(elapsed / TOTAL_MS, 0, 1);

                // Phase A (0 -> 0.34): fold flat button into centered origami plane
                // Phase B (0.34 -> 0.54): poise in center showing upper deck clearly
                // Phase C (0.54 -> 1.00): fly away toward upper-right and fade out
                let foldK = 1;
                let cx = 0;
                let cy = -6;
                let rxDeg = 6;
                let ryDeg = 12;
                let rzDeg = -22;
                let scale = 1.1;
                let opacity = 1;

                if (u <= 0.34) {
                    const p = u / 0.34;
                    foldK = easeOutCubic(p);
                    cx = 0;
                    cy = lerp(0, -6, foldK);
                    rxDeg = lerp(0, 6, foldK);
                    ryDeg = lerp(0, 12, foldK);
                    rzDeg = lerp(-12, -22, foldK);
                    scale = lerp(1.0, 1.1, foldK);
                } else if (u <= 0.54) {
                    const p = (u - 0.34) / 0.20;
                    const s = easeInOutSine(p);
                    const recoil = Math.sin(p * Math.PI);
                    cx = -8 * recoil;
                    cy = lerp(-6, -12, s) + 3 * recoil;
                    rxDeg = lerp(6, 10, s);
                    ryDeg = lerp(12, 8, s);
                    rzDeg = lerp(-22, -26, s);
                    scale = lerp(1.1, 1.16, s);
                } else {
                    const q = (u - 0.54) / 0.46;
                    const travel = Math.pow(q, 1.32);
                    cx = flyDistX * travel;
                    cy = -12 - flyDistY * Math.pow(travel, 0.94);
                    rxDeg = lerp(10, 42, easeOutCubic(q));
                    ryDeg = lerp(8, -12, q);
                    rzDeg = lerp(-26, -34, easeOutCubic(q));
                    scale = lerp(1.16, 0.32, Math.pow(q, 1.1));
                    opacity = q < 0.62 ? 1 : 1 - easeOutCubic((q - 0.62) / 0.38);
                }

                // Release rounded button clip once folded clear of outer corners
                if (foldK >= 0.28) {
                    meshGroup.removeAttribute('clip-path');
                }

                // Compute rotated target plane vertices & blend smoothly from flat rect
                const shadeBlend = clamp((foldK - 0.06) / 0.28, 0, 1);
                const keys = ['N', 'WL', 'LF', 'K', 'RF', 'WR'];
                const verts = {};
                keys.forEach((key) => {
                    const baseTarget = rotateEuler(CANON_PLANE[key], rxDeg, ryDeg, rzDeg);
                    const scaledTarget = [
                        baseTarget[0] * scale,
                        baseTarget[1] * scale,
                        baseTarget[2] * scale
                    ];
                    const p = lerp3(FLAT_RECT[key], scaledTarget, foldK);
                    verts[key] = [p[0] + cx, p[1] + cy, p[2]];
                });

                // 4 triangular facets (2 outer wings, 2 inner valley walls)
                const triDefs = [
                    [verts.N, verts.WL, verts.LF],
                    [verts.N, verts.LF, verts.K],
                    [verts.N, verts.K, verts.RF],
                    [verts.N, verts.RF, verts.WR]
                ];

                const renderedTris = triDefs.map((tri) => {
                    const [p, q, r] = tri;
                    let n = norm3(cross3(sub3(q, p), sub3(r, p)));
                    if (n[2] < 0) {
                        n = [-n[0], -n[1], -n[2]];
                    }
                    const lum = clamp((dot3(n, LIGHT_DIR) + 0.25) / 1.15, 0, 1);
                    const color = mixRgbString(lum, shadeBlend);
                    const avgZ = (p[2] + q[2] + r[2]) / 3;

                    const projPts = tri.map((pt) => {
                        const persp = FOCAL / Math.max(80, FOCAL - pt[2]);
                        const sx = cx + (pt[0] - cx) * persp;
                        const sy = cy + (pt[1] - cy) * persp;
                        return `${sx.toFixed(1)},${sy.toFixed(1)}`;
                    }).join(' ');

                    return { points: projPts, color, avgZ };
                });

                // Painter sort back-to-front so nearer origami facets always occlude rear ones
                renderedTris.sort((a, b) => a.avgZ - b.avgZ);

                for (let i = 0; i < 4; i++) {
                    facets[i].setAttribute('points', renderedTris[i].points);
                    facets[i].setAttribute('fill', renderedTris[i].color);
                    facets[i].setAttribute('stroke', renderedTris[i].color);
                }

                // Draw delicate fading flight slipstream trail during launch phase
                if (trailPath) {
                    if (u > 0.58) {
                        const q = (u - 0.58) / 0.42;
                        const tailPt = lerp3(verts.K, [cx, cy, 0], 0.35);
                        const startX = -10;
                        const startY = -8;
                        const ctrlX = lerp(startX, tailPt[0], 0.48) + 18;
                        const ctrlY = lerp(startY, tailPt[1], 0.55) + 10;
                        trailPath.setAttribute(
                            'd',
                            `M ${startX.toFixed(1)} ${startY.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${tailPt[0].toFixed(1)} ${tailPt[1].toFixed(1)}`
                        );
                        const trailOpacity = q < 0.25
                            ? lerp(0, 0.72, q / 0.25)
                            : lerp(0.72, 0, (q - 0.25) / 0.75);
                        trailPath.style.opacity = String(trailOpacity);
                    } else {
                        trailPath.style.opacity = '0';
                    }
                }

                planeSvg.style.opacity = String(opacity);

                if (u < 1) {
                    activeRafId = requestAnimationFrame(step);
                } else {
                    activeRafId = 0;
                    planeSvg.style.opacity = '0';
                    if (trailPath) trailPath.style.opacity = '0';
                    resolve();
                }
            };

            activeRafId = requestAnimationFrame(step);
        });

        const captchaContainer = contactForm.querySelector('.h-captcha-container');
        let requireCaptcha = true;

        const syncCaptchaVisibility = (needed) => {
            requireCaptcha = Boolean(needed);
            if (captchaContainer) {
                captchaContainer.hidden = !requireCaptcha;
            }
        };

        // Check existing 4-week signed pass on load
        fetch('/api/contact', { method: 'GET', headers: { 'Accept': 'application/json' } })
            .then(r => (r.ok ? r.json() : null))
            .then(data => {
                if (data && typeof data.requireCaptcha === 'boolean') {
                    syncCaptchaVisibility(data.requireCaptcha);
                }
            })
            .catch(() => { /* Static preview fallback: keep default */ });

        contactForm.addEventListener('submit', async e => {
            e.preventDefault();
            if (isSubmitting) return;

            if (!statusBox || !submitBtn) {
                console.error(
                    'Contact form status element or submit button is missing.'
                );
                return;
            }

            // Client-side verification for hCaptcha when required
            const hCaptchaResponse = contactForm.querySelector('[name="h-captcha-response"]')?.value;
            if (requireCaptcha && !hCaptchaResponse) {
                statusBox.hidden = false;
                statusBox.className = 'form-status error';
                statusBox.textContent = 'Please complete the hCaptcha verification before transmitting your message.';
                return;
            }

            isSubmitting = true;
            // Optimistic UI feedback before server round-trip settles
            statusBox.hidden = false;
            statusBox.className = 'form-status is-pending';
            statusBox.textContent = 'Transmitting your message...';

            submitBtn.disabled = true;

            const formData = new FormData(contactForm);
            const senderName = String(
                formData.get('name') || 'Portfolio Visitor'
            );
            const payload = {
                name: senderName,
                email: String(formData.get('email') || ''),
                message: String(formData.get('message') || ''),
                subject: `New Portfolio Message from ${senderName}`,
                'h-captcha-response': hCaptchaResponse
            };

            const flightPromise = runTransmitFlightAnimation();
            let sendSucceeded = false;

            const timeoutController = new AbortController();
            const requestTimeoutId = setTimeout(() => timeoutController.abort(), 15000);
            const requestSignal = (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function')
                ? AbortSignal.timeout(15000)
                : timeoutController.signal;

            try {
                const [response] = await Promise.all([
                    fetch('/api/contact', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Accept': 'application/json'
                        },
                        body: JSON.stringify(payload),
                        signal: requestSignal
                    }),
                    flightPromise
                ]);
                clearTimeout(requestTimeoutId);

                const result = await response.json();

                statusBox.className = 'form-status';
                if (response.ok && result.success) {
                    sendSucceeded = true;
                    statusBox.classList.add('success');
                    statusBox.textContent =
                        '✓ Message sent successfully! Thank you for contacting me.';

                    contactForm.reset();
                    if (window.hcaptcha && typeof window.hcaptcha.reset === 'function') {
                        window.hcaptcha.reset();
                    }
                    if (typeof result.remainingFreeThisWeek === 'number') {
                        syncCaptchaVisibility(result.remainingFreeThisWeek <= 0);
                    }
                } else {
                    console.error('Web3Forms submission failed:', result);
                    if (result.requireCaptcha) {
                        syncCaptchaVisibility(true);
                    }

                    statusBox.classList.add('error');
                    statusBox.textContent =
                        'Unable to send your message. ' +
                        (result.message ||
                            'Please check your settings and try again.');
                }
            } catch (error) {
                clearTimeout(requestTimeoutId);
                await flightPromise;
                console.error('Web3Forms request error:', error);

                statusBox.className = 'form-status error';
                statusBox.textContent = (error && (error.name === 'TimeoutError' || error.name === 'AbortError'))
                    ? 'Request timed out after 15 seconds. Please check your connection and try again.'
                    : 'A connection error occurred. Please check your internet connection and try again.';
            } finally {
                statusBox.hidden = false;
                if (seat) {
                    seat.classList.remove('is-animating');
                    if (sendSucceeded) {
                        seat.classList.add('is-sent');
                        setTimeout(() => {
                            seat.classList.remove('is-sent');
                            submitBtn.disabled = false;
                            isSubmitting = false;
                        }, 1600);
                    } else {
                        seat.classList.remove('is-sent');
                        submitBtn.disabled = false;
                        isSubmitting = false;
                    }
                } else {
                    submitBtn.disabled = false;
                    isSubmitting = false;
                }
            }
        });
    }

    /* --- Helper Utility --- */
    function id(elementId) {
        return document.getElementById(elementId);
    }

    /* --- Interactive Technical Domain Network Graph Handler --- */
    (function initNetworkGraph() {
        const stage = document.getElementById('radialNetworkStage');
        const nodes = document.querySelectorAll('.network-satellite-node');
        const skillBars = document.querySelectorAll('.skills-bars-card .skill-bar-wrapper');
        const hudTitle = document.getElementById('hudTitle');
        const hudIcon = document.getElementById('hudIcon');
        const hudDesc = document.getElementById('hudDesc');
        const hudTags = document.getElementById('hudTags');
        const hudBadge = document.getElementById('hudBadge');
        const hudPercent = document.getElementById('hudPercent');
        const hudProgressFill = document.getElementById('hudProgressFill');
        const hudStatusText = document.getElementById('hudStatusText');
        const hubTitle = document.querySelector('.hub-title');
        const hubTag = document.querySelector('.hub-tag');
        const hubIcon = document.querySelector('.hub-main-icon');
        const hubSquircle = document.querySelector('.hub-squircle');
        const detailHud = document.getElementById('networkDetailHud');

        // Master 8-Domain Specification
        const DOMAIN_DATA = [
            {
                index: 0,
                title: "Networking & Security",
                shortTitle: "NETWORK",
                icon: "fa-network-wired",
                percent: 80,
                badge: "CNSP & MikroTik Track",
                desc: "Hands-on enterprise networking on physical Cisco routers and switches alongside MikroTik RouterOS. Proficient in OSPF (single & multi-area), BGP, EIGRP, STP, VLANs, extended ACLs, Port Security, NAT, and MikroTik certified tracks (MTCNA, MTCRE, MTCSE) covering policy routing, QoS queues, and RouterOS firewall hardening.",
                tags: [
                    "Physical Cisco Hardware",
                    "MikroTik RouterOS",
                    "MTCNA / MTCRE / MTCSE",
                    "OSPF Multi-Area",
                    "BGP & EIGRP",
                    "VLANs & Inter-VLAN",
                    "STP & Port Security",
                    "Extended ACLs & NAT"
                ]
            },
            {
                index: 1,
                title: "Cybersecurity & Penetration Testing",
                shortTitle: "PENTESTING",
                icon: "fa-user-secret",
                percent: 70,
                badge: "EHP ISO 27001 Track",
                desc: "End-to-end offensive security methodology executed in Byte Capsule cyber labs: structured Information Gathering & Reconnaissance, deep service Enumeration, precision Exploitation (Metasploit, PrivEsc), Maintaining Access, and comprehensive vulnerability Reporting with remediation roadmaps.",
                tags: [
                    "Information Gathering & Recon",
                    "Service Enumeration",
                    "Exploitation & PrivEsc",
                    "Maintaining Access",
                    "Vulnerability Reporting",
                    "Metasploit Framework",
                    "Kerberos & SMB Attacks"
                ]
            },
            {
                index: 2,
                title: "Web Application Security",
                shortTitle: "WEB APP SEC",
                icon: "fa-globe",
                percent: 69,
                badge: "OWASP Top 10",
                desc: "Systematic assessment of web applications focusing on OWASP Top 10 vulnerabilities. Skilled in traffic interception and manipulation with Burp Suite, SQL Injection exploitation via SQLmap, Cross-Site Scripting (XSS), input validation bypass, and API endpoint security testing.",
                tags: [
                    "OWASP Top 10",
                    "Burp Suite Professional",
                    "SQL Injection (SQLmap)",
                    "Cross-Site Scripting (XSS)",
                    "Input Validation Bypass",
                    "API Security Auditing"
                ]
            },
            {
                index: 3,
                title: "Operating Systems & Active Directory",
                shortTitle: "ACTIVE DIRECTORY",
                icon: "fa-server",
                percent: 68,
                badge: "Enterprise AD",
                desc: "Windows Server 2016 domain infrastructure administration and attack path analysis. Experience configuring Domain Controllers, Group Policy Objects (GPO), user access rights, Kerberos and NTLM authentication protocols, and securing domain resources.",
                tags: [
                    "Active Directory",
                    "Windows Server 2016",
                    "Group Policy Objects (GPO)",
                    "Domain Controller Setup",
                    "Kerberos & NTLM",
                    "OU & Access Management"
                ]
            },
            {
                index: 4,
                title: "Scripting & Security Tools",
                shortTitle: "SCRIPTING",
                icon: "fa-terminal",
                percent: 65,
                badge: "Java OOP & Python",
                desc: "Core programming in Java alongside automation scripting in Python and Bash. Developing custom network utilities, automating repetitive Nmap scans, parsing Wireshark packet captures, and creating shell scripts for system administration.",
                tags: [
                    "Java (Core & OOP)",
                    "Python (Scripting & Automation)",
                    "Bash Shell Scripting",
                    "Nmap Scripting Engine",
                    "Custom Security Tooling",
                    "Log Parsing"
                ]
            },
            {
                index: 5,
                title: "Troubleshooting & Diagnostics",
                shortTitle: "TROUBLESHOOT",
                icon: "fa-wrench",
                percent: 89,
                badge: "Root Cause Forensics",
                desc: "Methodical troubleshooting across OSI Layers 1 through 7. Expert in Wireshark deep-packet analysis, diagnosing routing loops, resolving IP conflicts, cable continuity testing, system crash analysis, and hardware fault isolation.",
                tags: [
                    "Wireshark Deep-Packet Analysis",
                    "Root-Cause Diagnostics",
                    "Packet Drop Forensics",
                    "Hardware Crash Triage",
                    "Cable & Continuity Testing",
                    "Protocol Debugging"
                ]
            },
            {
                index: 6,
                title: "Linux & Virtualization",
                shortTitle: "LINUX & LABS",
                icon: "fab fa-linux",
                percent: 84,
                badge: "Linux Server & Ranges",
                desc: "Linux Server administration, command-line operations, and virtualization engineering. Deploying secure virtual testing environments using Kali Linux, Linux Server, VMware Workstation, and VirtualBox to simulate real-world cyber attack and defense scenarios.",
                tags: [
                    "Linux Server Administration",
                    "Kali Linux Tooling",
                    "VMware Workstation",
                    "VirtualBox Ranges",
                    "Server Hardening",
                    "Virtual Cyber Labs"
                ]
            },
            {
                index: 7,
                title: "IT Support & Hardware",
                shortTitle: "IT SUPPORT",
                icon: "fa-desktop",
                percent: 90,
                badge: "NSDA Level-3 & Level-4",
                desc: "Certified IT Support specialist with expertise in custom PC assembly/disassembly, component diagnostics, Windows OS installation, backup & disaster recovery, RJ45 Ethernet cable termination, SOHO file/printer sharing, and MS Office (Word, Excel, PowerPoint).",
                tags: [
                    "PC Assembly & Disassembly",
                    "Windows Install & Recovery",
                    "RJ45 Cable Crimping/Cutting",
                    "File & Printer Sharing",
                    "MS Office (Word/Excel/PPT)",
                    "Hardware Diagnostics",
                    "NSDA Level-3 & Level-4"
                ]
            }
        ];

        // Build 3D multi-layered spoke objects (Aura + Body + Hot Specular Core + 3D Shaded Plasma Orb + Sparks)
        const spokes = [];
        for (let i = 0; i < 8; i++) {
            const track = document.querySelector(`.spoke-track[data-spoke="${i}"]`);
            const aura = document.querySelector(`.beam-aura-${i}`);
            const body = document.querySelector(`.beam-body-${i}`);
            const core = document.querySelector(`.beam-core-${i}`);
            const orbG = document.querySelector(`.orb-${i}`);
            const spark0 = document.querySelector(`.spark-${i}-0`);
            const spark1 = document.querySelector(`.spark-${i}-1`);

            spokes.push({
                track,
                aura,
                body,
                core,
                orbG,
                sparks: [spark0, spark1].filter(Boolean),
                pathLen: track ? track.getTotalLength() : 200.7
            });
        }

        const hudProgressBar = document.getElementById('hudProgressBar');

        if (!nodes.length || !hudTitle) return;

        const defaultTitle = "Interactive Cyber Hub";
        const defaultIcon = "fa-crosshairs";
        const defaultDesc = "Click or hover any domain node or core competency to inspect technical capabilities, security vectors, and specialized tools.";
        const defaultTags = ["8 Operational Nodes", "Bi-Directional Sync", "Full Stack Security"];
        const defaultHubTitle = "NAFIS // CORE";
        const defaultHubTag = "Security Matrix";
        const defaultHubIcon = "fa-shield-halved";

        const getFullIcon = (icon) => {
            if (!icon) return 'fas fa-circle-dot';
            if (icon.includes(' ')) return icon;
            if (icon.startsWith('fa-linux')) return 'fab ' + icon;
            return 'fas ' + icon;
        };

        // Reset system to ambient default mode (no node stuck)
        function resetToDefault() {
            selectedNodeIndex = -1;
            hoverNodeIndex = -1;
            fastHoverPulse = null;

            if (hudTitle) hudTitle.textContent = defaultTitle;
            if (hudIcon) hudIcon.className = getFullIcon(defaultIcon);
            if (hudDesc) hudDesc.textContent = defaultDesc;
            if (hudBadge) hudBadge.textContent = "8 Domains";
            if (hudPercent) hudPercent.style.display = 'none';
            if (hudProgressBar) hudProgressBar.style.display = 'none';
            if (hudProgressFill) hudProgressFill.style.width = '0%';
            if (hudStatusText) hudStatusText.textContent = "ACTIVE";
            if (hudTags) hudTags.innerHTML = defaultTags.map(tag => '<span class="hud-tag-item">' + tag + '</span>').join('');
            if (detailHud) detailHud.classList.remove('active-hud');

            if (hubTitle) hubTitle.textContent = defaultHubTitle;
            if (hubTag) hubTag.textContent = defaultHubTag;
            if (hubIcon) hubIcon.className = getFullIcon(defaultHubIcon) + ' hub-main-icon';

            nodes.forEach(n => n.classList.remove('active-node', 'is-selected'));
            skillBars.forEach(b => b.classList.remove('is-selected'));
            document.querySelectorAll('.spoke-track, .spoke-beam-aura, .spoke-beam-body, .spoke-beam-core').forEach(spoke => {
                spoke.classList.remove('highlight-spoke');
            });
        }

        // Bi-directional synchronization function
        function applyDomain(index, isHoverPreview = false) {
            if (index < 0 || index >= DOMAIN_DATA.length) return;
            const d = DOMAIN_DATA[index];

            if (hudTitle) hudTitle.textContent = d.title;
            if (hudIcon) hudIcon.className = getFullIcon(d.icon);
            if (hudDesc) hudDesc.textContent = d.desc;
            if (hudBadge) hudBadge.textContent = d.badge;
            if (hudPercent) {
                hudPercent.style.display = 'inline-block';
                hudPercent.textContent = d.percent + '%';
            }
            if (hudProgressBar) hudProgressBar.style.display = 'block';
            if (hudProgressFill) hudProgressFill.style.width = d.percent + '%';
            if (hudStatusText) hudStatusText.textContent = isHoverPreview ? "INSPECTING" : "ACTIVE FOCUS";
            if (hudTags) hudTags.innerHTML = d.tags.map(tag => '<span class="hud-tag-item">' + tag + '</span>').join('');
            if (detailHud) detailHud.classList.add('active-hud');

            if (hubTitle) hubTitle.textContent = d.shortTitle + " // NODE";
            if (hubTag) hubTag.textContent = isHoverPreview ? "Inspecting" : "Active Focus";
            if (hubIcon) hubIcon.className = getFullIcon(d.icon) + ' hub-main-icon';

            // Sync satellite nodes
            nodes.forEach((n, idx) => {
                if (idx === index) {
                    n.classList.add('active-node', 'is-selected');
                } else {
                    n.classList.remove('active-node', 'is-selected');
                }
            });

            // Sync left competency bars
            skillBars.forEach((bar, idx) => {
                if (idx === index) {
                    bar.classList.add('is-selected');
                } else {
                    bar.classList.remove('is-selected');
                }
            });

            // Highlight matching spoke path
            document.querySelectorAll('.spoke-track, .spoke-beam-aura, .spoke-beam-body, .spoke-beam-core').forEach(spoke => {
                if (parseInt(spoke.getAttribute('data-spoke'), 10) === index) {
                    spoke.classList.add('highlight-spoke');
                } else {
                    spoke.classList.remove('highlight-spoke');
                }
            });
        }

        // Function to toggle the jump & pink state of the middle node
        function setHubJumpState(active) {
            if (!hubSquircle) return;
            if (active) {
                hubSquircle.classList.add('is-absorbing');
                if (detailHud) {
                    detailHud.classList.add('pulse-pink');
                }
            } else {
                hubSquircle.classList.remove('is-absorbing');
                if (detailHud) {
                    detailHud.classList.remove('pulse-pink');
                }
            }
        }

        let selectedNodeIndex = -1; // Default: idle ambient state (nothing stuck)
        let hoverNodeIndex = -1;
        let activeTimeout = null;

        /**
         * Physical Deep S-Curve 3D Beam Coordinate Math:
         * Deep S-curve arc length L = 200.7px (from leaf node at s = 0 to core center at s = 201px).
         * Center squircle border is at s = 166px.
         * Dash length = 50px.
         * - X = 0: 3D orb & beam enter at leaf node.
         * - X = 166: 3D orb FIRST TOUCHES main squircle border -> MIDDLE NODE JUMPS & TURNS PINK!
         * - X in [166, 218]: 62.5% of absorption duration (more than half) -> MIDDLE NODE HOLDS JUMP & PINK!
         * - X >= 218: MIDDLE NODE GOES BACK TO NORMAL FORM while 3D beam finishes dissolving!
         * - X >= 250: beam completely absorbed into center!
         */
        const DASH_LEN = 50;
        const TOUCH_X = 182; // Contact point at squircle border along S-curve
        const BUMP_END_X = 237; // 62.5% of touch duration (holds jump/pink then drops to normal form)
        const TOTAL_X = 270; // Point where beam is fully absorbed
        const FLIGHT_DURATION = 3600; // Smooth 3.6s flight duration

        function renderSpoke3D(s, X, p) {
            // Stroke Dashoffsets for the 3D multi-layer cylindrical tube
            const offset = DASH_LEN - X;
            if (s.aura) s.aura.style.strokeDashoffset = offset + 'px';
            if (s.body) s.body.style.strokeDashoffset = offset + 'px';
            if (s.core) s.core.style.strokeDashoffset = (44 - X) + 'px';

            // Alpha fade at start & end
            let alpha = 1;
            if (X < 15) alpha = X / 15;
            else if (X > 200) alpha = Math.max(0, 1 - (X - 200) / (TOTAL_X - 200));

            if (s.aura) s.aura.style.opacity = alpha;
            if (s.body) s.body.style.opacity = alpha;
            if (s.core) s.core.style.opacity = alpha;

            // Physical 3D Orb Position at the leading tip of the line
            if (s.orbG && s.track) {
                const clampedDist = Math.min(s.pathLen, Math.max(0, X));
                const tipPoint = s.track.getPointAtLength(clampedDist);

                // 3D Perspective Z-Arch: elevates upward in 3D perspective at the midpoint twist
                const zArch = Math.sin(p * Math.PI); // 0 -> 1 -> 0
                const scale3D = 0.9 + zArch * 0.45; // 0.9x -> 1.35x -> 0.9x

                s.orbG.style.opacity = alpha;
                s.orbG.setAttribute('transform', `translate(${tipPoint.x}, ${tipPoint.y}) scale(${scale3D})`);

                // 3D Color Shift (Cyan -> Neon Pink near core)
                const sphereEl = s.orbG.querySelector('.orb-sphere');
                if (sphereEl) {
                    if (p > 0.6) {
                        sphereEl.setAttribute('fill', 'url(#orbGradPink)');
                    } else {
                        sphereEl.setAttribute('fill', 'url(#orbGradCyan)');
                    }
                }

                // Trailing 3D spark embers
                s.sparks.forEach((spark, idx) => {
                    const lag = (idx + 1) * 14;
                    const sparkDist = Math.max(0, clampedDist - lag);
                    if (sparkDist > 0 && sparkDist < s.pathLen && alpha > 0.1) {
                        const spPt = s.track.getPointAtLength(sparkDist);
                        spark.setAttribute('cx', spPt.x);
                        spark.setAttribute('cy', spPt.y);
                        spark.style.opacity = (alpha * (0.85 - idx * 0.35));
                    } else {
                        spark.style.opacity = '0';
                    }
                });
            }
        }

        function hideSpoke3D(s) {
            if (s.aura) s.aura.style.opacity = '0';
            if (s.body) s.body.style.opacity = '0';
            if (s.core) s.core.style.opacity = '0';
            if (s.orbG) s.orbG.style.opacity = '0';
            s.sparks.forEach(sp => sp.style.opacity = '0');
        }

        // Organic Telemetry Burst Engine with Reduced Rest Time
        let activePulses = [];
        let nextBurstScheduledAt = 0;
        let isBurstWaiting = false;

        function triggerNewBurst(now) {
            // Pick burst count: ~45% Solo (1), ~35% Duo (2 with +0.8s offset), ~20% Trio (3 with +0.8s, +1.5s offsets)
            const roll = Math.random();
            let count = 1;
            if (roll > 0.75) {
                count = 3;
            } else if (roll > 0.40) {
                count = 2;
            }

            // Pick unique random nodes without repeats
            const available = [0, 1, 2, 3, 4, 5, 6, 7].sort(() => Math.random() - 0.5);
            const chosen = available.slice(0, count);

            const delays = [0, 750, 1400];
            chosen.forEach((nodeIdx, i) => {
                activePulses.push({
                    index: nodeIdx,
                    spoke: spokes[nodeIdx],
                    startTime: now + delays[i],
                    duration: FLIGHT_DURATION
                });
            });

            // Burst ends when last pulse finishes, followed by an ultra-short crisp rest lull (80ms - 180ms)
            const lastFinish = now + delays[count - 1] + FLIGHT_DURATION;
            const restPeriod = 80 + Math.random() * 100; // 0.08s - 0.18s
            nextBurstScheduledAt = lastFinish + restPeriod;
            isBurstWaiting = true;
        }

        // Start first burst
        triggerNewBurst(performance.now());

        let fastHoverPulse = null;
        let animFrameId = null;
        let isNetworkVisible = !('IntersectionObserver' in window);
        const reducedMotionBeams = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        function animateBeams(now) {
            animFrameId = null;
            if (!isNetworkVisible || document.hidden || reducedMotionBeams) return;

            let anyBeamTouching = false;
            const activeTargetIndex = (hoverNodeIndex >= 0) ? hoverNodeIndex : selectedNodeIndex;

            if (activeTargetIndex >= 0) {
                // When a domain is selected or hovered, stream focused 3D laser pulse along that spoke
                spokes.forEach((s, idx) => {
                    if (idx === activeTargetIndex) {
                        if (!fastHoverPulse) {
                            fastHoverPulse = {
                                startTime: now,
                                duration: 2600 // Smooth 2.6s transit
                            };
                        }
                        const elapsed = (now - fastHoverPulse.startTime) % fastHoverPulse.duration;
                        const p = elapsed / fastHoverPulse.duration; // 0 to 1
                        const X = p * TOTAL_X;

                        renderSpoke3D(s, X, p);

                        if (X >= TOUCH_X && X <= BUMP_END_X) {
                            anyBeamTouching = true;
                        }
                    } else {
                        hideSpoke3D(s);
                    }
                });
            } else {
                fastHoverPulse = null;

                // Check if time to trigger the next random telemetry burst wave
                if (isBurstWaiting && now >= nextBurstScheduledAt) {
                    isBurstWaiting = false;
                    triggerNewBurst(now);
                }

                // Filter out completed pulses
                activePulses = activePulses.filter(pulse => (now - pulse.startTime) < pulse.duration);

                const activeIndices = new Set();

                activePulses.forEach(pulse => {
                    const elapsed = now - pulse.startTime;
                    if (elapsed >= 0 && elapsed <= pulse.duration) {
                        activeIndices.add(pulse.index);
                        const p = elapsed / pulse.duration;
                        const X = p * TOTAL_X;

                        renderSpoke3D(pulse.spoke, X, p);

                        // Jumps & turns pink when line first touches (X >= TOUCH_X) and holds for 62.5% of absorption
                        if (X >= TOUCH_X && X <= BUMP_END_X) {
                            anyBeamTouching = true;
                        }
                    }
                });

                // Hide inactive spokes
                spokes.forEach((s, idx) => {
                    if (!activeIndices.has(idx)) {
                        hideSpoke3D(s);
                    }
                });
            }

            // Set middle node jump & pink state
            setHubJumpState(anyBeamTouching);

            if (isNetworkVisible && !document.hidden && !reducedMotionBeams) {
                animFrameId = requestAnimationFrame(animateBeams);
            }
        }

        const startBeamLoop = () => {
            if (!animFrameId && isNetworkVisible && !document.hidden && !reducedMotionBeams) {
                animFrameId = requestAnimationFrame(animateBeams);
            }
        };

        const networkObserveTarget = stage || detailHud;
        if ('IntersectionObserver' in window && networkObserveTarget) {
            const beamObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    isNetworkVisible = entry.isIntersecting;
                    if (isNetworkVisible) {
                        startBeamLoop();
                    } else if (animFrameId) {
                        cancelAnimationFrame(animFrameId);
                        animFrameId = null;
                    }
                });
            }, { rootMargin: '250px' });
            beamObserver.observe(networkObserveTarget);
        } else {
            startBeamLoop();
        }

        document.addEventListener('visibilitychange', () => {
            if (!document.hidden && isNetworkVisible) startBeamLoop();
        });

        function handleSelect(index) {
            clearTimeout(activeTimeout);
            if (selectedNodeIndex === index) {
                // Clicking active node toggles off back to ambient default
                resetToDefault();
            } else {
                selectedNodeIndex = index;
                hoverNodeIndex = -1;
                fastHoverPulse = null;
                applyDomain(index, false);
            }
        }

        function handleHoverEnter(index) {
            clearTimeout(activeTimeout);
            hoverNodeIndex = index;
            fastHoverPulse = null;
            applyDomain(index, true);
        }

        function handleHoverLeave() {
            activeTimeout = setTimeout(() => {
                hoverNodeIndex = -1;
                fastHoverPulse = null;
                if (selectedNodeIndex >= 0) {
                    applyDomain(selectedNodeIndex, false);
                } else {
                    resetToDefault();
                }
            }, 120);
        }

        // Attach listeners to right Radial Satellite Nodes
        nodes.forEach((node) => {
            const index = parseInt(node.getAttribute('data-node'), 10);
            node.addEventListener('click', (e) => {
                e.stopPropagation();
                handleSelect(index);
            });
            node.addEventListener('pointerenter', () => handleHoverEnter(index));
            node.addEventListener('pointerleave', handleHoverLeave);
            node.addEventListener('focus', () => handleHoverEnter(index));
            node.addEventListener('blur', handleHoverLeave);
        });

        // Attach listeners to left Core Competency Bars (Bi-Directional Link)
        skillBars.forEach((bar) => {
            const index = parseInt(bar.getAttribute('data-node'), 10);
            bar.addEventListener('click', (e) => {
                e.stopPropagation();
                handleSelect(index);
            });
            bar.addEventListener('pointerenter', () => handleHoverEnter(index));
            bar.addEventListener('pointerleave', handleHoverLeave);
            bar.addEventListener('focus', () => handleHoverEnter(index));
            bar.addEventListener('blur', handleHoverLeave);
            bar.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelect(index);
                }
            });
        });

        // Middle Node Cursor Hover Interaction -> Reveals core matrix status
        const networkHub = document.getElementById('networkHub');
        if (networkHub) {
            const hubEnter = () => {
                networkHub.classList.add('active-hub');
                if (detailHud) detailHud.classList.add('active-hud');
                hudTitle.textContent = "NAFIS // CORE";
                hudIcon.className = "fas fa-shield-halved";
                if (hudBadge) hudBadge.textContent = "Security Nexus";
                if (hudPercent) {
                    hudPercent.style.display = 'inline-block';
                    hudPercent.textContent = "100%";
                }
                if (hudProgressBar) hudProgressBar.style.display = 'block';
                if (hudProgressFill) hudProgressFill.style.width = "100%";
                if (hudStatusText) hudStatusText.textContent = "CORE MATRIX";
                hudDesc.textContent = "Primary security operational nexus. Coordinating threat telemetry, network architectures, and active defenses across all 8 satellite nodes.";
                hudTags.innerHTML = ["Core Engine", "Security Matrix", "Active Nexus", "8 Domains"].map(tag => '<span class="hud-tag-item">' + tag + '</span>').join('');
            };
            const hubLeave = () => {
                networkHub.classList.remove('active-hub');
                if (selectedNodeIndex >= 0) {
                    applyDomain(selectedNodeIndex, false);
                } else {
                    resetToDefault();
                }
            };
            networkHub.addEventListener('mouseenter', hubEnter);
            networkHub.addEventListener('mouseleave', hubLeave);
            networkHub.addEventListener('pointerenter', hubEnter);
            networkHub.addEventListener('pointerleave', hubLeave);
            networkHub.addEventListener('click', (e) => {
                e.stopPropagation();
                if (selectedNodeIndex >= 0) {
                    resetToDefault();
                }
            });
        }

        // Click outside anywhere to deselect and drop the bumped node back down
        document.addEventListener('click', (e) => {
            if (selectedNodeIndex >= 0) {
                // If user clicks outside satellite nodes and skill bars
                if (!e.target.closest('.network-satellite-node, .skill-bar-wrapper')) {
                    resetToDefault();
                }
            }
        });

        // Also dismiss on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && selectedNodeIndex >= 0) {
                resetToDefault();
            }
        });

        // Initialize with ambient idle state (no node stuck by default)
        resetToDefault();
    })();

    /* --- 10. WebGL2 Halftone Reveal Dual Texture Engine (Rakib -> Ronaldo) --- */
    function initAboutHalftoneReveal() {
        const stage = document.getElementById('aboutPortraitStage');
        const canvas = document.getElementById('aboutHalftoneCanvas');
        if (!stage || !canvas) return;

        const gl = canvas.getContext('webgl2', {
            alpha: true,
            antialias: true,
            depth: false,
            premultipliedAlpha: false
        });
        if (!gl) {
            console.warn('WebGL2 not supported for Halftone Reveal.');
            return;
        }

        const VERTEX_SHADER = `#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

        const MASK_SHADER = `#version 300 es
precision highp float;
uniform sampler2D uPrevious;
uniform vec2 uTexture;
uniform vec2 uView;
uniform vec2 uFrom;
uniform vec2 uTo;
uniform float uRadius;
uniform float uSoftness;
uniform float uStrength;
uniform float uFade;
out vec4 outColor;

float segment(vec2 p, vec2 a, vec2 b) {
  vec2 ab = b - a;
  float h = clamp(dot(p - a, ab) / max(dot(ab, ab), 0.0001), 0.0, 1.0);
  return length(p - a - ab * h);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uTexture;
  vec2 p = vec2(uv.x, 1.0 - uv.y) * uView;
  float trail = max(texture(uPrevious, uv).r - uFade, 0.0);
  float band = max(uRadius * uSoftness, 1.0);
  float brush = clamp((uRadius - segment(p, uFrom, uTo)) / band, 0.0, 1.0);
  brush = brush * brush * (3.0 - 2.0 * brush);
  outColor = vec4(max(trail, brush * uStrength), 0.0, 0.0, 1.0);
}`;

        const VIEW_SHADER = `#version 300 es
precision highp float;
uniform sampler2D uImageTop;     // Rakib (Clean Photo)
uniform sampler2D uImageBottom;  // Ronaldo (Revealed Underneath)
uniform sampler2D uMask;
uniform vec2 uResolution;
uniform vec2 uView;
uniform float uDpr;
uniform vec4 uFrame;
uniform float uCell;
uniform float uAngle;
uniform float uReverse;
uniform vec4 uBursts[4];
uniform float uBurstWidth;
out vec4 outColor;

mat2 rotate(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c);
}

vec4 photo(sampler2D tex, vec2 p, float lod, float margin) {
  vec2 uv = (p - uFrame.xy) / uFrame.zw;
  vec4 c = textureLod(tex, clamp(uv, 0.0, 1.0), lod);
  vec2 slack = margin * uCell / uFrame.zw;
  vec2 inside = step(-slack, uv) * step(uv, 1.0 + slack);
  float keep = inside.x * inside.y * c.a;
  return vec4(c.rgb, keep);
}

float reach(float t) {
  t = clamp(t, 0.0, 1.0);
  return t < 0.785 ? sqrt(t / 3.14159) : mix(0.5, 0.72, (t - 0.785) / 0.215);
}

float burst(vec2 p) {
  float value = 0.0;
  for (int i = 0; i < 4; i++) {
    vec4 b = uBursts[i];
    if (b.w <= 0.0) continue;
    float offset = distance(p, b.xy) - b.z;
    float edge = offset > 0.0 ? offset / (uBurstWidth * 0.35) : -offset / uBurstWidth;
    value = max(value, clamp(1.0 - edge, 0.0, 1.0) * b.w);
  }
  return value;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y) / uDpr;
  float base = uAngle;

  vec4 rakib = photo(uImageTop, p, 0.0, 0.0);
  vec4 ronaldo = photo(uImageBottom, p, 0.0, 0.0);

  if (rakib.a < 0.002 && ronaldo.a < 0.002) {
    outColor = vec4(0.0);
    return;
  }

  // 1. Cursor / Wander Reveal Mask (React Bits Halftone aperture)
  vec2 maskUv = vec2(p.x / uView.x, 1.0 - p.y / uView.y);
  float shown = max(texture(uMask, maskUv).r, burst(p));
  shown = mix(shown, 1.0 - shown, uReverse);
  shown = shown * shown * (3.0 - 2.0 * shown);

  vec2 q = rotate(base) * p / uCell;
  float d = length(fract(q) - 0.5);
  float r = reach(1.0) * 1.08 * shown;
  float w = max(fwidth(d), 0.0001) * 0.75;
  float k = smoothstep(r + w, r - w, d) * clamp(r / (w * 2.0), 0.0, 1.0);

  // 2. Natural Halftone Blend (Clean Rakib Photo -> Halftone Bloom -> Ronaldo)
  vec3 result = mix(rakib.rgb, ronaldo.rgb, k);
  float alpha = clamp(mix(rakib.a, ronaldo.a, k), 0.0, 1.0);

  outColor = vec4(result, alpha);
}`;

        const compileShader = (type, src) => {
            const s = gl.createShader(type);
            gl.shaderSource(s, src);
            gl.compileShader(s);
            if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
                console.error(gl.getShaderInfoLog(s));
            }
            return s;
        };

        const linkProgram = (fSrc) => {
            const p = gl.createProgram();
            gl.attachShader(p, compileShader(gl.VERTEX_SHADER, VERTEX_SHADER));
            gl.attachShader(p, compileShader(gl.FRAGMENT_SHADER, fSrc));
            gl.bindAttribLocation(p, 0, 'aPosition');
            gl.linkProgram(p);
            return p;
        };

        const maskProg = linkProgram(MASK_SHADER);
        const viewProg = linkProgram(VIEW_SHADER);

        const maskUniforms = {};
        ['uPrevious', 'uTexture', 'uView', 'uFrom', 'uTo', 'uRadius', 'uSoftness', 'uStrength', 'uFade'].forEach(n => {
            maskUniforms[n] = gl.getUniformLocation(maskProg, n);
        });

        const viewUniforms = {};
        ['uImageTop', 'uImageBottom', 'uMask', 'uResolution', 'uView', 'uDpr', 'uFrame', 'uCell', 'uAngle', 'uReverse', 'uBursts', 'uBurstWidth'].forEach(n => {
            viewUniforms[n] = gl.getUniformLocation(viewProg, n);
        });

        const vao = gl.createVertexArray();
        const buf = gl.createBuffer();
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

        const createMaskFBO = (w, h) => {
            const tex = gl.createTexture();
            gl.bindTexture(gl.TEXTURE_2D, tex);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            const fb = gl.createFramebuffer();
            gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
            gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
            gl.clearColor(0, 0, 0, 1);
            gl.clear(gl.COLOR_BUFFER_BIT);
            gl.bindFramebuffer(gl.FRAMEBUFFER, null);
            return { texture: tex, framebuffer: fb, width: w, height: h };
        };

        let masks = [createMaskFBO(2, 2), createMaskFBO(2, 2)];

        const createPlaceholderTexture = () => {
            const tex = gl.createTexture();
            gl.bindTexture(gl.TEXTURE_2D, tex);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            return tex;
        };

        const populateTexture = (tex, src, fallbackKey) => {
            const img = new Image();
            img.decoding = 'async';
            img.onload = () => {
                gl.bindTexture(gl.TEXTURE_2D, tex);
                gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
                gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
                tex.naturalWidth = img.naturalWidth;
                tex.naturalHeight = img.naturalHeight;
                tex.loaded = true;
            };
            img.onerror = () => {
                if (fallbackKey && window.HALFTONE_IMAGES && window.HALFTONE_IMAGES[fallbackKey]) {
                    const fb = new Image();
                    fb.decoding = 'async';
                    fb.onload = img.onload;
                    fb.src = window.HALFTONE_IMAGES[fallbackKey];
                }
            };
            img.src = src;
        };

        const texRakib = createPlaceholderTexture();
        const texRonaldo = createPlaceholderTexture();
        let texturesRequested = false;

        const ensureTexturesLoaded = () => {
            if (texturesRequested) return;
            texturesRequested = true;
            const rakibSrc = (window.HALFTONE_IMAGES && window.HALFTONE_IMAGES.rakib) ? window.HALFTONE_IMAGES.rakib : 'assets/rakib-halftone.webp';
            const ronaldoSrc = (window.HALFTONE_IMAGES && window.HALFTONE_IMAGES.ronaldo) ? window.HALFTONE_IMAGES.ronaldo : 'assets/ronaldo-halftone.webp';
            populateTexture(texRakib, rakibSrc, 'rakib');
            populateTexture(texRonaldo, ronaldoSrc, 'ronaldo');
        };

        const pointer = { x: 300, y: 390, inside: false };
        const brush = { x: 300, y: 390, px: 300, py: 390 };
        const bursts = [];
        const burstData = new Float32Array(16);

        const wanderAt = (t, w, h) => [
            w * (0.5 + 0.26 * Math.sin(t * 0.53) + 0.08 * Math.sin(t * 1.31 + 0.6)),
            h * (0.44 + 0.20 * Math.sin(t * 0.71 + 1.1) + 0.06 * Math.cos(t * 1.57))
        ];

        let drift = 0;
        let presence = 0;

        const resize = () => {
            const w = stage.clientWidth;
            const h = stage.clientHeight;
            if (!w || !h) return;
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
            const mw = Math.round(w * 0.5);
            const mh = Math.round(h * 0.5);
            if (masks[0].width !== mw || masks[0].height !== mh) {
                masks = [createMaskFBO(mw, mh), createMaskFBO(mw, mh)];
            }
        };

        resize();
        window.addEventListener('resize', resize);

        const getPointerPos = (e) => {
            const rect = stage.getBoundingClientRect();
            const scaleX = rect.width ? (stage.clientWidth / rect.width) : 1;
            const scaleY = rect.height ? (stage.clientHeight / rect.height) : 1;
            return {
                x: (e.clientX - rect.left) * scaleX,
                y: (e.clientY - rect.top) * scaleY
            };
        };

        stage.addEventListener('pointerenter', e => {
            const pos = getPointerPos(e);
            pointer.x = pos.x;
            pointer.y = pos.y;
            brush.x = pos.x;
            brush.y = pos.y;
            brush.px = pos.x;
            brush.py = pos.y;
            pointer.inside = true;
        });

        stage.addEventListener('pointermove', e => {
            const pos = getPointerPos(e);
            pointer.x = pos.x;
            pointer.y = pos.y;
            pointer.inside = true;
        });

        stage.addEventListener('pointerleave', () => {
            pointer.inside = false;
        });

        stage.addEventListener('pointerdown', e => {
            const pos = getPointerPos(e);
            bursts.push({ x: pos.x, y: pos.y, start: performance.now() });
            if (bursts.length > 4) bursts.shift();
        });

        let isVisible = false;
        let lastTime = 0;
        let hasIntroRun = false;
        let halftoneRafId = 0;

        function startHalftoneLoop() {
            if (!halftoneRafId && isVisible && !document.hidden) {
                lastTime = 0;
                halftoneRafId = requestAnimationFrame(render);
            }
        }

        function render(now) {
            halftoneRafId = 0;
            if (!isVisible || document.hidden) return;

            const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 1 / 60;
            lastTime = now;

            const stageW = stage.clientWidth || 600;
            const stageH = stage.clientHeight || 780;

            let targetX = pointer.x;
            let targetY = pointer.y;

            if (!pointer.inside) {
                drift = Math.min(1, drift + dt / 1.2);
                const [wx, wy] = wanderAt(now / 1000, stageW, stageH);
                const k = drift * drift * (3 - 2 * drift);
                targetX += (wx - targetX) * k;
                targetY += (wy - targetY) * k;
            } else {
                drift = 0;
            }

            const engaged = true;
            presence += ((engaged ? 1 : 0) - presence) * (1 - Math.exp(-dt / 0.16));

            const follow = 1 - Math.exp(-dt / 0.038);
            brush.x += (targetX - brush.x) * follow;
            brush.y += (targetY - brush.y) * follow;

            burstData.fill(0);
            for (let i = bursts.length - 1; i >= 0; i--) {
                if ((now - bursts[i].start) / 1000 >= 1.35) bursts.splice(i, 1);
            }
            bursts.forEach((b, i) => {
                const k = (now - b.start) / 1000 / 1.35;
                burstData[i * 4] = b.x;
                burstData[i * 4 + 1] = b.y;
                burstData[i * 4 + 2] = 480 * Math.sin(k * Math.PI / 2);
                burstData[i * 4 + 3] = 1 - k * k;
            });

            // Pass 1: Ping-Pong Mask Buffer
            gl.bindFramebuffer(gl.FRAMEBUFFER, masks[1].framebuffer);
            gl.viewport(0, 0, masks[1].width, masks[1].height);
            gl.useProgram(maskProg);
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, masks[0].texture);
            gl.uniform1i(maskUniforms.uPrevious, 0);
            gl.uniform2f(maskUniforms.uTexture, masks[1].width, masks[1].height);
            gl.uniform2f(maskUniforms.uView, stage.clientWidth, stage.clientHeight);
            gl.uniform2f(maskUniforms.uFrom, brush.px, brush.py);
            gl.uniform2f(maskUniforms.uTo, brush.x, brush.y);
            gl.uniform1f(maskUniforms.uRadius, 160);
            gl.uniform1f(maskUniforms.uSoftness, 0.6);
            gl.uniform1f(maskUniforms.uStrength, presence);
            gl.uniform1f(maskUniforms.uFade, dt / 1.2);
            gl.bindVertexArray(vao);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
            masks.reverse();

            brush.px = brush.x;
            brush.py = brush.y;

            // Pass 2: Main View Screen Render
            gl.bindFramebuffer(gl.FRAMEBUFFER, null);
            gl.viewport(0, 0, canvas.width, canvas.height);
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT);

            gl.useProgram(viewProg);
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, texRakib);
            gl.uniform1i(viewUniforms.uImageTop, 0);

            gl.activeTexture(gl.TEXTURE1);
            gl.bindTexture(gl.TEXTURE_2D, texRonaldo);
            gl.uniform1i(viewUniforms.uImageBottom, 1);

            gl.activeTexture(gl.TEXTURE2);
            gl.bindTexture(gl.TEXTURE_2D, masks[0].texture);
            gl.uniform1i(viewUniforms.uMask, 2);

            const w = stage.clientWidth;
            const h = stage.clientHeight;
            const dpr = canvas.width / w;
            gl.uniform2f(viewUniforms.uResolution, canvas.width, canvas.height);
            gl.uniform2f(viewUniforms.uView, w, h);
            gl.uniform1f(viewUniforms.uDpr, dpr);

            const imgW = 1086;
            const imgH = 1448;
            const scale = Math.min(w / imgW, h / imgH);
            const fw = imgW * scale;
            const fh = imgH * scale;
            const fx = (w - fw) / 2;
            const fy = (h - fh) / 2;
            gl.uniform4f(viewUniforms.uFrame, fx, fy, fw, fh);

            gl.uniform1f(viewUniforms.uCell, 6.0);
            gl.uniform1f(viewUniforms.uAngle, 45 * Math.PI / 180);
            gl.uniform1f(viewUniforms.uReverse, 0.0);
            gl.uniform4fv(viewUniforms.uBursts, burstData);
            gl.uniform1f(viewUniforms.uBurstWidth, 144);

            gl.bindVertexArray(vao);
            gl.drawArrays(gl.TRIANGLES, 0, 3);

            if (isVisible && !document.hidden) {
                halftoneRafId = requestAnimationFrame(render);
            }
        }

        // Preload textures cleanly before user reaches #about (800px early or after Hero settles)
        const preloadObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    ensureTexturesLoaded();
                    preloadObserver.disconnect();
                }
            });
        }, { rootMargin: '800px' });
        preloadObserver.observe(stage);

        if ('requestIdleCallback' in window) {
            requestIdleCallback(() => ensureTexturesLoaded(), { timeout: 2500 });
        } else {
            setTimeout(() => ensureTexturesLoaded(), 1200);
        }

        // Viewport intersection observer to run shader loop only when visible
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                isVisible = entry.isIntersecting;
                if (isVisible) {
                    ensureTexturesLoaded();
                    startHalftoneLoop();
                    if (!hasIntroRun) {
                        hasIntroRun = true;
                        // Trigger gentle intro burst sweep
                        setTimeout(() => {
                            bursts.push({
                                x: stage.clientWidth * 0.5,
                                y: stage.clientHeight * 0.32,
                                start: performance.now()
                            });
                        }, 500);
                    }
                }
            });
        }, { threshold: 0.05 });

        document.addEventListener('visibilitychange', () => {
            if (!document.hidden && isVisible) startHalftoneLoop();
        });

        observer.observe(stage);
    }
    initAboutHalftoneReveal();

    /* --- 11. Project Architecture & IP Matrix Modal --- */
    const projectModal = id('projectModal');
    const openBtns = [id('openProjectModalBtn'), id('openProjectDetailsBtn')].filter(Boolean);
    const closeModalBtn = id('closeProjectModalBtn');
    const modalBackdrop = id('projectModalBackdrop');
    let lastFocusedTrigger = null;

    if (projectModal && openBtns.length) {
        const openModal = (trigger) => {
            lastFocusedTrigger = trigger || null;
            projectModal.hidden = false;
            document.body.style.overflow = 'hidden';
            if (closeModalBtn) closeModalBtn.focus();
        };

        const closeModal = () => {
            projectModal.hidden = true;
            document.body.style.overflow = '';
            if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
                lastFocusedTrigger.focus();
            }
        };

        openBtns.forEach(btn => btn.addEventListener('click', () => openModal(btn)));
        if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
        if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !projectModal.hidden) {
                closeModal();
            }
        });
    }

    /* --- 12. Deferred Third-Party Scripts & Adaptive Device Loading --- */
    (function initDeferredIntegrations() {
        const injectScript = (src, attrs = {}) => {
            if (document.querySelector(`script[src="${src}"]`)) return;
            const s = document.createElement('script');
            s.src = src;
            s.async = true;
            Object.entries(attrs).forEach(([k, v]) => {
                if (k === 'fetchPriority') s.setAttribute('fetchpriority', String(v));
                else s[k] = v;
            });
            document.body.appendChild(s);
        };

        const runAfterLoad = (fn) => {
            const schedule = () => {
                if ('requestIdleCallback' in window) {
                    requestIdleCallback(fn, { timeout: 2200 });
                } else {
                    setTimeout(fn, 250);
                }
            };
            if (document.readyState === 'complete') schedule();
            else window.addEventListener('load', schedule, { once: true });
        };

        // Load Web3Forms hCaptcha only once the user nears or engages with Contact
        const contactSection = id('contact');
        const contactFormEl = id('contactForm');
        let web3FormsInjected = false;
        const loadWeb3Forms = () => {
            if (web3FormsInjected) return;
            web3FormsInjected = true;
            injectScript('https://web3forms.com/client/script.js', { defer: true, fetchPriority: 'low' });
        };

        if (contactSection && 'IntersectionObserver' in window) {
            const formObserver = new IntersectionObserver((entries) => {
                if (entries.some(e => e.isIntersecting)) {
                    formObserver.disconnect();
                    loadWeb3Forms();
                }
            }, { rootMargin: '500px' });
            formObserver.observe(contactSection);
        }
        contactFormEl?.addEventListener('focusin', loadWeb3Forms, { once: true });
        contactFormEl?.addEventListener('pointerenter', loadWeb3Forms, { once: true });

        // Defer GlowCursor WebGL simulation strictly to fine-pointer desktop hardware after initial paint
        runAfterLoad(() => {
            const saveData = Boolean(navigator.connection && navigator.connection.saveData);
            const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
            const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            if (isFinePointer && !reduced && !saveData) {
                injectScript('GlowCursor.js?v=20261127_aligned', { fetchPriority: 'low' });
            }

            // Load Vercel Analytics only when deployed over non-local HTTP(S)
            const host = window.location.hostname;
            const isProdHost = window.location.protocol.startsWith('http') &&
                host !== 'localhost' && host !== '127.0.0.1';
            if (isProdHost) {
                injectScript('/_vercel/insights/script.js', { defer: true, fetchPriority: 'low' });
            }
        });
    })();

    /* --- 13. Passive Real User Monitoring (RUM Core Web Vitals) --- */
    (function initRealUserMetrics() {
        const metrics = (window.__perfMetrics = {
            ttfbMs: null,
            lcpMs: null,
            cls: 0,
            inpMs: null
        });

        try {
            const navEntry = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
            if (navEntry && typeof navEntry.responseStart === 'number') {
                metrics.ttfbMs = Math.round(navEntry.responseStart);
            }

            if (!('PerformanceObserver' in window)) return;

            const lcpObs = new PerformanceObserver((list) => {
                const last = list.getEntries().at(-1);
                if (last) metrics.lcpMs = Math.round(last.startTime);
            });
            lcpObs.observe({ type: 'largest-contentful-paint', buffered: true });

            let clsTotal = 0;
            const clsObs = new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    if (!entry.hadRecentInput) clsTotal += entry.value;
                }
                metrics.cls = Number(clsTotal.toFixed(4));
            });
            clsObs.observe({ type: 'layout-shift', buffered: true });

            if (PerformanceObserver.supportedEntryTypes && PerformanceObserver.supportedEntryTypes.includes('event')) {
                const inpObs = new PerformanceObserver((list) => {
                    for (const entry of list.getEntries()) {
                        if (entry.interactionId && (!metrics.inpMs || entry.duration > metrics.inpMs)) {
                            metrics.inpMs = Math.round(entry.duration);
                        }
                    }
                });
                inpObs.observe({ type: 'event', durationThreshold: 40, buffered: true });
            }
        } catch (err) {
            // Non-blocking metrics fallback when unsupported by browser privacy settings
        }
    })();

});

