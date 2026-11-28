// Theme toggle functionality
function toggleTheme() {
    const body = document.body;
    const themeIcon = document.getElementById('theme-icon');
    const currentTheme = body.getAttribute('data-theme');
    
    if (currentTheme === 'dark') {
        body.removeAttribute('data-theme');
        themeIcon.className = 'fas fa-moon';
        localStorage.setItem('theme', 'light');
    } else {
        body.setAttribute('data-theme', 'dark');
        themeIcon.className = 'fas fa-sun';
        localStorage.setItem('theme', 'dark');
    }
}

// Language toggle functionality
function toggleLanguage() {
    const body = document.body;
    const languageText = document.getElementById('language-text');
    const currentLanguage = body.getAttribute('data-lang') || 'es';
    
    if (currentLanguage === 'es') {
        body.setAttribute('data-lang', 'en');
        languageText.textContent = 'ES';
        translatePage('en');
        localStorage.setItem('language', 'en');
    } else {
        body.setAttribute('data-lang', 'es');
        languageText.textContent = 'EN';
        translatePage('es');
        localStorage.setItem('language', 'es');
    }
}

// Translation function
function translatePage(language) {
    const elements = document.querySelectorAll('[data-es][data-en]');
    elements.forEach(element => {
        if (language === 'en') {
            element.textContent = element.getAttribute('data-en');
        } else {
            element.textContent = element.getAttribute('data-es');
        }
    });
    
    // Update PDF button aria-label
    const pdfButton = document.getElementById('pdf-button');
    if (pdfButton) {
        pdfButton.setAttribute('aria-label', language === 'en' ? 'Download CV in PDF' : 'Descargar CV en PDF');
    }
}

// Load saved theme and language on page load
document.addEventListener('DOMContentLoaded', function() {
    const savedTheme = localStorage.getItem('theme');
    const savedLanguage = localStorage.getItem('language') || 'es';
    const themeIcon = document.getElementById('theme-icon');
    const languageText = document.getElementById('language-text');
    
    // Load theme
    if (savedTheme === 'dark') {
        document.body.setAttribute('data-theme', 'dark');
        themeIcon.className = 'fas fa-sun';
    } else {
        themeIcon.className = 'fas fa-moon';
    }
    
    // Load language
    document.body.setAttribute('data-lang', savedLanguage);
    if (savedLanguage === 'en') {
        languageText.textContent = 'ES';
        translatePage('en');
    } else {
        languageText.textContent = 'EN';
        translatePage('es');
    }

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

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});
