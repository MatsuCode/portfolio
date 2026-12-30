// MATSUCODE Portfolio: vanilla interactive helpers
// Ready to receive a PT/EN i18n dictionary mapping onto [data-i18n] attributes.

document.addEventListener('DOMContentLoaded', () => {
    const isPortuguese = document.documentElement.lang === 'pt-BR';
    const topbar = document.getElementById('topbar');
    const menuToggle = document.getElementById('menu-toggle');
    const mobileNav = document.getElementById('mobile-nav');
    const toast = document.getElementById('toast');

    // 1. Sticky topbar border on scroll
    const updateScrollState = () => {
        if (!topbar) return;
        topbar.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });

    // 2. Mobile navigation drawer
    const setMenuOpen = (open) => {
        if (!menuToggle || !mobileNav) return;
        menuToggle.setAttribute('aria-expanded', String(open));
        mobileNav.hidden = !open;
    };

    if (menuToggle && mobileNav) {
        menuToggle.addEventListener('click', () => {
            const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
            setMenuOpen(!isOpen);
        });

        mobileNav.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => setMenuOpen(false));
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') setMenuOpen(false);
        });
    }

    // 3. Hero featured showcase switcher
    const showcaseTabs = document.querySelectorAll('.showcase-tab');
    const showcasePanels = document.querySelectorAll('.showcase-panel');
    const showcaseIndex = document.getElementById('showcase-index');
    const totalShowcase = showcasePanels.length;

    showcaseTabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            const target = tab.dataset.showcase;

            showcaseTabs.forEach((btn) => {
                const isActive = btn === tab;
                btn.classList.toggle('active', isActive);
                btn.setAttribute('aria-selected', String(isActive));
            });

            showcasePanels.forEach((panel) => {
                const isMatch = panel.dataset.panel === target;
                panel.classList.toggle('active', isMatch);
                panel.hidden = !isMatch;
            });

            if (showcaseIndex) {
                const displayNumber = String(Number(target) + 1).padStart(2, '0');
                const displayTotal = String(totalShowcase).padStart(2, '0');
                const highlightLabel = isPortuguese ? 'DESTAQUE' : 'HIGHLIGHT';
                showcaseIndex.textContent = `${highlightLabel} ${displayNumber} / ${displayTotal}`;
            }
        });
    });

    // 4. Lab category filter
    const filterButtons = document.querySelectorAll('.filter-btn');
    const labCards = document.querySelectorAll('.lab-card');

    filterButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.filter;

            filterButtons.forEach((item) => {
                const isActive = item === btn;
                item.classList.toggle('active', isActive);
                item.setAttribute('aria-selected', String(isActive));
            });

            labCards.forEach((card) => {
                const matches = filter === 'all' || card.dataset.category === filter;
                card.hidden = !matches;
            });
        });
    });

    // 5. Copy email button + toast feedback
    let toastTimer;
    const showToast = (message) => {
        if (!toast) return;
        toast.textContent = message;
        toast.classList.add('is-visible');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2400);
    };

    document.querySelectorAll('[data-copy-email]').forEach((button) => {
        button.addEventListener('click', async () => {
            const email = button.dataset.copyEmail;
            try {
                await navigator.clipboard.writeText(email);
                showToast(`${isPortuguese ? 'Copiado' : 'Copied'} ${email}`);
            } catch {
                // Fallback for restricted clipboard contexts
                const textarea = document.createElement('textarea');
                textarea.value = email;
                textarea.style.position = 'fixed';
                textarea.style.opacity = '0';
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand('copy');
                document.body.removeChild(textarea);
                showToast(`${isPortuguese ? 'Copiado' : 'Copied'} ${email}`);
            }
        });
    });

    // 6. Active navigation link tracking
    const navLinks = document.querySelectorAll('.nav-link');
    const trackedSections = [...navLinks]
        .map((link) => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);

    if ('IntersectionObserver' in window && trackedSections.length) {
        const sectionObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    const id = `#${entry.target.id}`;
                    navLinks.forEach((link) => {
                        link.classList.toggle('is-active', link.getAttribute('href') === id);
                    });
                });
            },
            { rootMargin: '-40% 0px -50% 0px', threshold: 0 }
        );

        trackedSections.forEach((section) => sectionObserver.observe(section));
    }

    // 7. Gentle scroll reveal (respects reduced motion)
    const revealItems = document.querySelectorAll('.reveal');
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || !('IntersectionObserver' in window)) {
        revealItems.forEach((el) => el.classList.add('is-visible'));
    } else {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                });
            },
            { threshold: 0.05, rootMargin: '0px 0px -30px 0px' }
        );

        revealItems.forEach((el) => revealObserver.observe(el));
    }
});
