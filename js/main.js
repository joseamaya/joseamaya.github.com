// Safe storage (localStorage can throw in private mode / disabled contexts)
const storage = {
    get(key) {
        try {
            return localStorage.getItem(key);
        } catch (error) {
            return null;
        }
    },
    set(key, value) {
        try {
            localStorage.setItem(key, value);
        } catch (error) {
            // Storage is optional: the page still works without persistence.
        }
    }
};

function currentTheme() {
    return document.body.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}

function currentLanguage() {
    return document.body.getAttribute('data-lang') === 'en' ? 'en' : 'es';
}

function updateThemeLabel() {
    const button = document.querySelector('.theme-toggle');
    if (!button) return;

    const isLight = currentTheme() === 'light';
    const labels = currentLanguage() === 'en'
        ? { light: 'Switch to dark theme', dark: 'Switch to light theme' }
        : { light: 'Cambiar a tema oscuro', dark: 'Cambiar a tema claro' };

    button.setAttribute('aria-label', isLight ? labels.light : labels.dark);
    button.setAttribute('aria-pressed', String(isLight));
}

// Apply the theme. The icon shows the action, not the current state.
function applyTheme(theme, persist = false) {
    const isLight = theme === 'light';

    if (isLight) {
        document.body.setAttribute('data-theme', 'light');
    } else {
        document.body.removeAttribute('data-theme');
    }
    document.documentElement.style.colorScheme = isLight ? 'light' : 'dark';

    const themeColor = document.getElementById('theme-color');
    if (themeColor) {
        themeColor.setAttribute('content', isLight ? '#f6f8fa' : '#0d1117');
    }

    const themeIcon = document.getElementById('theme-icon');
    if (themeIcon) {
        themeIcon.className = isLight ? 'fas fa-moon' : 'fas fa-sun';
    }

    updateThemeLabel();

    if (persist) {
        storage.set('theme', isLight ? 'light' : 'dark');
    }
}

function toggleTheme() {
    applyTheme(currentTheme() === 'light' ? 'dark' : 'light', true);
}

function updateControlLabels() {
    const language = currentLanguage();

    const pdfButton = document.getElementById('pdf-button');
    if (pdfButton) {
        pdfButton.setAttribute('aria-label', language === 'en' ? 'Download CV in PDF' : 'Descargar CV en PDF');
    }

    const languageButton = document.querySelector('.language-toggle');
    if (languageButton) {
        languageButton.setAttribute('aria-label', language === 'en' ? 'Change language' : 'Cambiar idioma');
    }

    updateThemeLabel();
}

function translatePage(language) {
    const lang = language === 'en' ? 'en' : 'es';

    document.querySelectorAll('[data-es][data-en]').forEach(element => {
        element.textContent = element.getAttribute(lang === 'en' ? 'data-en' : 'data-es');
    });

    updateControlLabels();
}

function applyLanguage(language, persist = false) {
    const lang = language === 'en' ? 'en' : 'es';

    document.body.setAttribute('data-lang', lang);
    document.documentElement.lang = lang;

    const languageText = document.getElementById('language-text');
    if (languageText) {
        languageText.textContent = lang === 'en' ? 'ES' : 'EN';
    }

    translatePage(lang);

    if (persist) {
        storage.set('language', lang);
    }
}

function toggleLanguage() {
    applyLanguage(currentLanguage() === 'es' ? 'en' : 'es', true);
}

// Restore saved preferences and wire up the scroll animations.
document.addEventListener('DOMContentLoaded', function () {
    const savedTheme = storage.get('theme');
    const savedLanguage = storage.get('language') || 'es';

    applyTheme(savedTheme === 'light' ? 'light' : 'dark');
    applyLanguage(savedLanguage);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    // Animate skill bars on scroll
    const observerOptions = {
        threshold: 0.5,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const skillBars = entry.target.querySelectorAll('.skill-progress');
                skillBars.forEach(bar => {
                    const width = bar.style.width;
                    bar.style.width = '0%';
                    setTimeout(() => {
                        bar.style.width = width;
                    }, 200);
                });
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe skill cards
    const skillCards = document.querySelectorAll('.card');
    skillCards.forEach(card => {
        if (card.querySelector('.skill-progress')) {
            observer.observe(card);
        }
    });
});

// Smooth scrolling for anchor links. Guard against non-selector hrefs.
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (event) {
        const href = this.getAttribute('href');
        if (!href || href === '#') return;

        let target;
        try {
            target = document.querySelector(href);
        } catch (error) {
            return;
        }

        if (target) {
            event.preventDefault();
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});
