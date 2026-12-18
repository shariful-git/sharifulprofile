/**
 * Md Shariful Islam — Portfolio
 * Vanilla JS, no dependencies. Loaded with `defer` from index.html.
 *
 * Contents
 *   1. Cursor ring          — soft ring trailing the pointer (fine pointers only)
 *   2. Scroll reveals       — fades in `.reveal` elements as they enter the viewport
 *   3. Hero entrance        — staggered `.anim-hero` animation on load
 *   4. Counters             — counts up the `[data-count]` stats in the hero panel
 *   5. Navigation           — scrolled state, active section, liquid pill indicator
 *   6. Mobile menu          — open/close, focus trap, Esc to close
 *   7. CV preview           — PDF in a <dialog> on desktop, new tab elsewhere
 *
 * Respects `prefers-reduced-motion` throughout.
 */
(() => {
    'use strict';

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // =============================================
    // CURSOR RING — trails the native pointer (fine pointers only)
    // =============================================
    const follower = document.getElementById('cursorFollower');

    function initCursor() {
        if (!follower) return;
        if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
        if (reducedMotion) return;

        let mouseX = -100;
        let mouseY = -100;
        let followerX = -100;
        let followerY = -100;

        document.body.classList.add('has-cursor');

        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
        });

        const hoverEls = document.querySelectorAll('a, button, [data-hover]');
        hoverEls.forEach((el) => {
            el.addEventListener('mouseenter', () => follower.classList.add('hovering'));
            el.addEventListener('mouseleave', () => follower.classList.remove('hovering'));
        });

        function animate() {
            followerX += (mouseX - followerX) * 0.1;
            followerY += (mouseY - followerY) * 0.1;
            follower.style.left = followerX + 'px';
            follower.style.top = followerY + 'px';

            requestAnimationFrame(animate);
        }

        animate();
    }

    initCursor();

    // =============================================
    // INTERSECTION OBSERVER — Scroll reveals
    // =============================================
    const revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                        revealObserver.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.05, rootMargin: '0px 0px -20px 0px' }
        );
        revealEls.forEach((el) => revealObserver.observe(el));
    } else {
        revealEls.forEach((el) => el.classList.add('visible'));
    }

    // =============================================
    // HERO ANIMATIONS — Staggered entry on load
    // =============================================
    let heroAnimated = false;
    function animateHero() {
        if (heroAnimated) return;
        heroAnimated = true;
        const heroEls = document.querySelectorAll('.anim-hero');
        if (reducedMotion) {
            heroEls.forEach((el) => el.classList.add('in'));
            return;
        }
        heroEls.forEach((el) => {
            const delay = parseInt(el.dataset.delay || '0', 10) * 120;
            setTimeout(() => el.classList.add('in'), 200 + delay);
        });
    }

    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(animateHero);
    } else {
        window.addEventListener('load', animateHero);
    }
    // Safety fallback if web fonts are slow or blocked
    setTimeout(animateHero, 450);

    // =============================================
    // COUNTER ANIMATION — Stats
    // =============================================
    function animateCounters() {
        const counters = document.querySelectorAll('[data-count]');
        if (!counters.length) return;

        if (reducedMotion || !('IntersectionObserver' in window)) {
            counters.forEach((c) => {
                c.textContent = c.dataset.count;
            });
            return;
        }

        const counterObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const el = entry.target;
                        const target = parseInt(el.dataset.count, 10);
                        let current = 0;
                        const step = Math.max(target / 30, 1);
                        const interval = setInterval(() => {
                            current += step;
                            if (current >= target) {
                                current = target;
                                clearInterval(interval);
                            }
                            el.textContent = Math.floor(current);
                        }, 40);
                        counterObserver.unobserve(el);
                    }
                });
            },
            { threshold: 0.5 }
        );

        counters.forEach((c) => counterObserver.observe(c));
    }

    animateCounters();

    // =============================================
    // NAV — Scroll behavior, active state & liquid pill
    // =============================================
    const navbar = document.getElementById('navbar');
    const navLinksContainer = document.getElementById('navLinks');
    const navLiquidPill = document.getElementById('navLiquidPill');
    const navPillLinks = navLinksContainer ? navLinksContainer.querySelectorAll('a[data-nav]') : [];
    const navDataLinks = document.querySelectorAll('[data-nav]');
    const sections = Array.from(document.querySelectorAll('section[id]'));
    let isHoveringNav = false;
    let pillMoveTimer = null;
    let pillSettleTimer = null;
    let lastPillLeft = null;

    function moveLiquidPill(targetLink) {
        if (!navLiquidPill || !navLinksContainer || !targetLink) {
            if (navLiquidPill) navLiquidPill.style.opacity = '0';
            return;
        }

        const li = targetLink.parentElement;
        if (!li || li.offsetWidth === 0 || targetLink.offsetWidth === 0) {
            navLiquidPill.style.opacity = '0';
            return;
        }

        const left = li.offsetLeft + targetLink.offsetLeft;
        const width = targetLink.offsetWidth;
        const moved = lastPillLeft !== null && Math.abs(lastPillLeft - left) > 2;
        lastPillLeft = left;

        clearTimeout(pillMoveTimer);
        clearTimeout(pillSettleTimer);

        if (moved) {
            navLiquidPill.classList.add('is-moving');
            pillMoveTimer = setTimeout(() => {
                navLiquidPill.classList.remove('is-moving');
            }, 220);
        }

        navLiquidPill.style.width = width + 'px';
        navLiquidPill.style.transform = moved
            ? `translateX(${left}px) scaleX(1.06) scaleY(0.93)`
            : `translateX(${left}px) scaleX(1) scaleY(1)`;
        navLiquidPill.style.opacity = '1';

        if (moved) {
            pillSettleTimer = setTimeout(() => {
                navLiquidPill.style.transform = `translateX(${left}px) scaleX(1) scaleY(1)`;
            }, 90);
        }
    }

    function syncActiveLiquidPill() {
        if (isHoveringNav || !navLinksContainer) return;
        const activeLink = navLinksContainer.querySelector('a.active');
        if (activeLink) {
            moveLiquidPill(activeLink);
        } else if (navLiquidPill) {
            navLiquidPill.style.opacity = '0';
        }
    }

    function getActiveSectionId() {
        const scrollY = window.scrollY;
        const docHeight = document.documentElement.scrollHeight;
        const winHeight = window.innerHeight;

        if (scrollY + winHeight >= docHeight - 10 && sections.length > 0) {
            return sections[sections.length - 1].id;
        }

        const triggerPoint = scrollY + Math.min(200, winHeight * 0.28);
        let currentId = '';

        for (let i = 0; i < sections.length; i++) {
            const sec = sections[i];
            const top = sec.getBoundingClientRect().top + scrollY;
            if (triggerPoint >= top) {
                currentId = sec.id;
            }
        }

        return currentId;
    }

    function handleNavScroll() {
        if (!navbar) return;
        const scrollY = window.scrollY;
        navbar.classList.toggle('scrolled', scrollY > 30);

        const currentId = getActiveSectionId();
        navDataLinks.forEach((link) => {
            const href = link.getAttribute('href');
            const isActive = href === '#' + currentId;
            link.classList.toggle('active', isActive);
            if (isActive) {
                link.setAttribute('aria-current', 'location');
            } else {
                link.removeAttribute('aria-current');
            }
        });

        syncActiveLiquidPill();
    }

    if (navLinksContainer) {
        navPillLinks.forEach((link) => {
            link.addEventListener('pointerenter', (e) => {
                if (e.pointerType === 'mouse') {
                    isHoveringNav = true;
                    moveLiquidPill(link);
                }
            });
            link.addEventListener('click', () => {
                isHoveringNav = false;
                moveLiquidPill(link);
            });
        });

        navLinksContainer.addEventListener('pointerleave', () => {
            isHoveringNav = false;
            syncActiveLiquidPill();
        });

        window.addEventListener('resize', syncActiveLiquidPill);

        if (typeof ResizeObserver !== 'undefined') {
            const navResizeObserver = new ResizeObserver(syncActiveLiquidPill);
            navResizeObserver.observe(navLinksContainer);
        }

        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(syncActiveLiquidPill);
        }
    }

    window.addEventListener('scroll', handleNavScroll, { passive: true });
    handleNavScroll();

    // =============================================
    // MOBILE MENU
    // =============================================
    const hamburger = document.getElementById('hamburger');
    const mobNav = document.getElementById('mobNav');
    const mobLinks = mobNav ? mobNav.querySelectorAll('a') : [];

    mobLinks.forEach((link) => link.setAttribute('tabindex', '-1'));

    function toggleMob() {
        if (!hamburger || !mobNav) return;
        const isOpen = hamburger.classList.toggle('open');
        mobNav.classList.toggle('open', isOpen);
        hamburger.setAttribute('aria-expanded', String(isOpen));
        mobNav.setAttribute('aria-hidden', String(!isOpen));
        mobNav.inert = !isOpen;
        mobLinks.forEach((link) => {
            if (isOpen) link.removeAttribute('tabindex');
            else link.setAttribute('tabindex', '-1');
        });
        document.body.style.overflow = isOpen ? 'hidden' : '';
        if (isOpen && mobLinks.length) mobLinks[0].focus();
    }

    function closeMob(restoreFocus = false) {
        if (!hamburger || !mobNav) return;
        hamburger.classList.remove('open');
        mobNav.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        mobNav.setAttribute('aria-hidden', 'true');
        mobNav.inert = true;
        mobLinks.forEach((link) => link.setAttribute('tabindex', '-1'));
        document.body.style.overflow = '';
        if (restoreFocus) hamburger.focus();
    }

    if (hamburger) {
        hamburger.addEventListener('click', toggleMob);
    }
    mobLinks.forEach((link) => link.addEventListener('click', () => closeMob()));
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && mobNav && mobNav.classList.contains('open')) {
            closeMob(true);
            return;
        }

        if (e.key === 'Tab' && mobNav && mobNav.classList.contains('open') && mobLinks.length) {
            const first = mobLinks[0];
            const last = mobLinks[mobLinks.length - 1];
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        }
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 768 && mobNav && mobNav.classList.contains('open')) closeMob();
    });

    // =============================================
    // CV PREVIEW — modal PDF viewer on desktop.
    // Links point at the PDF (target=_blank), so without JS, on phones/tablets,
    // or where the browser can't show PDFs inline, they simply open it in a new tab.
    // =============================================
    const cvModal = document.getElementById('cvModal');
    const cvFrame = cvModal ? cvModal.querySelector('.cv-modal__frame') : null;
    const cvClose = cvModal ? cvModal.querySelector('[data-cv-close]') : null;

    function canPreviewInline() {
        if (!cvModal || !cvFrame || typeof cvModal.showModal !== 'function') return false;
        if (navigator.pdfViewerEnabled === false) return false;
        return window.matchMedia('(min-width: 769px) and (pointer: fine)').matches;
    }

    function openCv(e) {
        if (!canPreviewInline()) return; // fall back to the link's default (new tab)
        e.preventDefault();
        closeMob();
        if (!cvFrame.getAttribute('src')) cvFrame.setAttribute('src', cvFrame.dataset.src);
        cvModal.showModal();
        document.body.classList.add('cv-open');
        if (cvClose) cvClose.focus();
    }

    document.querySelectorAll('[data-cv-preview]').forEach((link) => {
        link.addEventListener('click', openCv);
    });

    if (cvModal) {
        // <dialog> handles Esc, focus trapping and focus return natively
        cvModal.addEventListener('close', () => document.body.classList.remove('cv-open'));
        // click on the dimmed backdrop closes it
        cvModal.addEventListener('click', (e) => {
            if (e.target === cvModal) cvModal.close();
        });
        if (cvClose) cvClose.addEventListener('click', () => cvModal.close());
    }

    // Anchor scrolling is handled natively: CSS `scroll-behavior: smooth`
    // (disabled under prefers-reduced-motion) plus `scroll-margin-top` for the fixed nav.
})();

