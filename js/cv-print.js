// Printable CV: builds a two-column A4 layout (#cv-print) from the page content
// and prints it. Styles live in css/cv-print.css (print media only).
// Preview the print layout on screen with ?cv (and ?cv=en for English).

const CV_SITE = 'https://joseamaya.github.io/';

const CV_LABELS = {
    es: {
        profile: 'Perfil', experience: 'Experiencia', earlier: 'Experiencia anterior',
        talks: 'Charlas', projects: 'Proyectos', contact: 'Contacto', skills: 'Habilidades',
        languages: 'Idiomas', education: 'Educación', communities: 'Comunidades',
        present: 'Actualidad', allTalks: 'Todas las charlas',
        native: 'Nativo', advanced: 'Avanzado', intermediate: 'Intermedio', basic: 'Básico',
        file: 'Jose_Miguel_Amaya_CV_Espanol'
    },
    en: {
        profile: 'Profile', experience: 'Experience', earlier: 'Earlier experience',
        talks: 'Talks', projects: 'Projects', contact: 'Contact', skills: 'Skills',
        languages: 'Languages', education: 'Education', communities: 'Communities',
        present: 'Present', allTalks: 'All talks',
        native: 'Native', advanced: 'Advanced', intermediate: 'Intermediate', basic: 'Basic',
        file: 'Jose_Miguel_Amaya_CV_English'
    }
};

// Skills shown as grouped tags (no percentages). Edit freely.
const CV_SKILLS = [
    { es: 'Backend', en: 'Backend', items: ['Python', 'Django', 'Django REST Framework', 'FastAPI', 'REST / GraphQL', 'Microservicios|Microservices'] },
    { es: 'IA y LLMs', en: 'AI & LLMs', items: ['LangChain', 'LangGraph', 'RAG', 'Agentes de IA|AI agents'] },
    { es: 'Datos', en: 'Data', items: ['PostgreSQL', 'MongoDB', 'SQL / NoSQL', 'Multitenancy'] },
    { es: 'Herramientas', en: 'Tools', items: ['GNU/Linux', 'n8n', 'Odoo'] }
];

// Roles that ended before this year are listed compactly under "earlier experience".
const CV_DETAILED_SINCE = 2016;

const CV_MONTHS = [
    ['ene', 'enero', 'jan'], ['feb', 'febrero'], ['mar', 'marzo'], ['abr', 'abril', 'apr'],
    ['may', 'mayo'], ['jun', 'junio'], ['jul', 'julio'], ['ago', 'agosto', 'aug'],
    ['sep', 'set', 'septiembre'], ['oct', 'octubre'], ['nov', 'noviembre'], ['dic', 'diciembre', 'dec']
];
const CV_MONTH_SHORT = {
    es: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
    en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
};

function cvEl(tag, attrs, ...children) {
    const node = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
        if (v === undefined || v === null || v === false) return;
        if (k === 'class') node.className = v;
        else node.setAttribute(k, v);
    });
    children.flat().forEach(child => {
        if (child === undefined || child === null || child === '') return;
        node.append(child instanceof Node ? child : document.createTextNode(child));
    });
    return node;
}

function cvIcon(name) {
    return cvEl('i', { class: name, 'aria-hidden': 'true' });
}

function cvText(el, lang) {
    if (!el) return '';
    const localized = el.getAttribute('data-' + lang);
    return (localized && localized.trim()) || el.textContent.replace(/\s+/g, ' ').trim();
}

function cvPick(value, lang) {
    const [es, en] = value.split('|');
    return lang === 'en' && en ? en : es;
}

function cvPeriod(raw, lang) {
    const text = (raw || '').replace(/[()]/g, '').trim();
    return text.split(/\s+-\s+/).map(part => {
        if (/^(actualidad|presente|present)$/i.test(part)) return CV_LABELS[lang].present;
        return part.replace(/[A-Za-zÁÉÍÓÚáéíóú]+/g, word => {
            const idx = CV_MONTHS.findIndex(names => names.includes(word.toLowerCase()));
            return idx >= 0 ? CV_MONTH_SHORT[lang][idx] : word;
        });
    }).join(' – ');
}

function cvEndYear(period) {
    if (/actualidad|presente|present/i.test(period)) return Infinity;
    const years = period.match(/\d{4}/g);
    return years ? Number(years[years.length - 1]) : 0;
}

function cvFindCard(pattern) {
    return Array.from(document.querySelectorAll('.card')).find(card => {
        const title = card.querySelector('.card-title');
        return title && pattern.test(title.getAttribute('data-es') || title.textContent);
    });
}

// Only innermost items: the markup has an unclosed wrapper .experience-item.
function cvItems(card) {
    if (!card) return [];
    return Array.from(card.querySelectorAll('.experience-item'))
        .filter(item => !item.querySelector('.experience-item'));
}

function cvParseItem(item, lang) {
    const header = item.querySelector('.experience-header');
    if (header) {
        const desc = item.querySelector('.experience-description p[data-es]');
        const link = item.querySelector('a[href]');
        return {
            title: cvText(item.querySelector('.experience-title'), lang),
            company: cvText(item.querySelector('.experience-company'), lang),
            period: cvPeriod(cvText(item.querySelector('.experience-date'), lang), lang),
            description: cvText(desc, lang),
            url: link ? new URL(link.getAttribute('href'), CV_SITE).href : ''
        };
    }
    const lines = item.querySelectorAll('.terminal-line');
    const firstArgs = lines[0] ? lines[0].querySelectorAll('.terminal-argument') : [];
    const arg = line => line ? line.querySelector('.terminal-argument') : null;
    return {
        title: cvText(firstArgs[0], lang),
        company: cvText(arg(lines[1]), lang),
        period: cvPeriod(firstArgs.length > 1 ? firstArgs[firstArgs.length - 1].textContent : '', lang),
        description: cvText(arg(lines[2]), lang),
        url: ''
    };
}

function cvSection(title, ...content) {
    return cvEl('section', { class: 'cv-section' }, cvEl('h2', { class: 'cv-h' }, title), ...content);
}

function cvLink(url, text) {
    return cvEl('a', { href: url }, text || url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''));
}

function cvLanguageLevel(percent, t) {
    if (percent >= 95) return t.native;
    if (percent >= 80) return t.advanced;
    if (percent >= 50) return t.intermediate;
    return t.basic;
}

function buildCvPrint(lang) {
    lang = lang === 'en' ? 'en' : 'es';
    const t = CV_LABELS[lang];
    const q = selector => document.querySelector(selector);

    // --- Data from the page ---
    const name = q('.header h1').textContent.trim();
    const subtitle = cvText(q('.header .subtitle'), lang).split('|').map(s => s.trim()).join(' · ');
    const location = cvText(q('.header .location .terminal-argument'), lang);
    const photo = q('.profile-image');
    const aboutCard = cvFindCard(/Acerca de mí/);
    const about = aboutCard ? cvText(aboutCard.querySelector('.terminal-line[style] .terminal-argument'), lang) : '';

    const email = (q('a[href^="mailto:"]') || {}).textContent || '';
    const social = label => {
        const a = q(`.social-link[aria-label="${label}"]`);
        return a ? a.href : '';
    };

    const jobs = cvItems(cvFindCard(/Experiencia Laboral/)).map(it => cvParseItem(it, lang));
    const recent = jobs.filter(j => cvEndYear(j.period) >= CV_DETAILED_SINCE);
    const earlier = jobs.filter(j => cvEndYear(j.period) < CV_DETAILED_SINCE);

    const community = cvItems(cvFindCard(/Comunidades & Charlas/)).map(it => cvParseItem(it, lang));
    const talks = community.filter(c => /^(Ponente|Speaker)$/.test(c.title)).map(c => {
        const [event, talk] = c.company.split(/\s+—\s+/);
        return { event: event || '', talk: (talk || c.company).replace(/[“”"]/g, ''), period: c.period, url: c.url };
    });
    const slides = community.find(c => /slides\.com/.test(c.url));
    const communities = community.filter(c => /^(Fundador|Founder)$/.test(c.title));

    const education = cvItems(cvFindCard(/Educación/)).map(it => cvParseItem(it, lang))
        .filter(e => !/Secundaria|Primaria|Secondary|Primary/i.test(e.title));
    const projects = cvItems(cvFindCard(/Proyectos Personales/)).map(it => cvParseItem(it, lang));

    const languagesCard = cvFindCard(/Idiomas/);
    const languages = languagesCard ? Array.from(languagesCard.querySelectorAll('.skill-item')).map(it => ({
        name: cvText(it.querySelector('.skill-name'), lang),
        level: cvLanguageLevel(parseInt(it.querySelector('.skill-percentage').textContent, 10), t)
    })) : [];

    // --- Sidebar ---
    const contactRows = [
        email && ['fas fa-envelope', cvLink('mailto:' + email, email)],
        ['fas fa-globe', cvLink(CV_SITE)],
        social('LinkedIn') && ['fab fa-linkedin', cvLink(social('LinkedIn'))],
        social('GitHub') && ['fab fa-github', cvLink(social('GitHub'))],
        location && ['fas fa-location-dot', location]
    ].filter(Boolean);

    const side = cvEl('aside', { class: 'cv-side' },
        photo && cvEl('img', { class: 'cv-photo', src: photo.getAttribute('src'), alt: '' }),
        cvSection(t.contact, cvEl('ul', { class: 'cv-contact' },
            contactRows.map(([icon, value]) => cvEl('li', {}, cvIcon(icon), cvEl('span', {}, value))))),
        cvSection(t.skills, CV_SKILLS.map(group => cvEl('div', { class: 'cv-skill-group' },
            cvEl('h3', {}, group[lang]),
            cvEl('ul', { class: 'cv-tags' }, group.items.map(s => cvEl('li', {}, cvPick(s, lang))))))),
        cvSection(t.languages, cvEl('ul', { class: 'cv-langs' },
            languages.map(l => cvEl('li', {}, cvEl('strong', {}, l.name), cvEl('span', {}, l.level))))),
        cvSection(t.education, education.map(e => cvEl('div', { class: 'cv-side-item' },
            cvEl('strong', {}, e.title), cvEl('span', {}, e.company), cvEl('em', {}, e.period))))
    );

    // --- Main column ---
    const main = cvEl('main', { class: 'cv-main' },
        cvEl('header', { class: 'cv-header' },
            cvEl('h1', {}, name),
            cvEl('p', { class: 'cv-role' }, subtitle)),
        about && cvSection(t.profile, cvEl('p', { class: 'cv-about' }, about)),
        cvSection(t.experience, cvEl('div', { class: 'cv-timeline' }, recent.map(j => cvEl('article', { class: 'cv-job' },
            cvEl('div', { class: 'cv-row' }, cvEl('h3', {}, j.title), cvEl('span', { class: 'cv-date' }, j.period)),
            cvEl('p', { class: 'cv-company' }, j.company),
            j.description && cvEl('p', { class: 'cv-desc' }, j.description))))),
        earlier.length && cvSection(t.earlier, cvEl('ul', { class: 'cv-compact' }, earlier.map(j => cvEl('li', {},
            cvEl('span', {}, cvEl('strong', {}, j.title), ' · ', j.company),
            cvEl('span', { class: 'cv-date' }, j.period))))),
        talks.length && cvEl('section', { class: 'cv-section' },
            cvEl('h2', { class: 'cv-h' }, t.talks, slides && cvEl('span', { class: 'cv-h-link' }, cvLink(slides.url, t.allTalks + ' ↗'))),
            cvEl('div', { class: 'cv-grid' }, talks.map(k => cvEl('article', { class: 'cv-card' },
                cvEl('h3', {}, k.url ? cvLink(k.url, k.talk) : k.talk),
                cvEl('p', { class: 'cv-meta' }, `${k.event} · ${k.period}`))))),
        communities.length && cvSection(t.communities, cvEl('ul', { class: 'cv-compact' }, communities.map(c => cvEl('li', {},
            cvEl('span', {}, cvEl('strong', {}, c.company), ' · ', c.title),
            cvEl('span', { class: 'cv-date' }, c.period))))),
        projects.length && cvSection(t.projects, cvEl('div', { class: 'cv-grid' }, projects.map(p => cvEl('article', { class: 'cv-card' },
            cvEl('h3', { class: 'cv-mono' }, p.url ? cvLink(p.url, p.title) : p.title),
            cvEl('p', { class: 'cv-meta' }, p.description)))))
    );

    const root = cvEl('div', { id: 'cv-print', lang },
        cvEl('div', { class: 'cv-side-bg', 'aria-hidden': 'true' }),
        cvEl('div', { class: 'cv' }, side, main));

    const previous = document.getElementById('cv-print');
    if (previous) previous.replaceWith(root);
    else document.body.appendChild(root);
    return t.file;
}

let cvSavedTitle = null;
let cvForcedLang = null; // set by ?cv=es|en

function prepareCvPrint() {
    const lang = cvForcedLang || document.body.getAttribute('data-lang') || 'es';
    const fileName = buildCvPrint(lang);
    if (cvSavedTitle === null) cvSavedTitle = document.title;
    document.title = fileName; // default file name in "Save as PDF"
}

// Kept as the button's handler name (onclick="downloadPDF()").
function downloadPDF() {
    prepareCvPrint();
    window.print();
}

window.addEventListener('beforeprint', prepareCvPrint);
window.addEventListener('afterprint', () => {
    if (cvSavedTitle !== null) document.title = cvSavedTitle;
    cvSavedTitle = null;
});

// ?cv or ?cv=en: show the print layout on screen (also used for headless PDF export).
document.addEventListener('DOMContentLoaded', () => {
    const param = new URLSearchParams(location.search).get('cv');
    if (param === null) return;
    if (param === 'en' || param === 'es') cvForcedLang = param;
    document.title = buildCvPrint(cvForcedLang || document.body.getAttribute('data-lang') || 'es');
    document.documentElement.classList.add('cv-preview');
});
