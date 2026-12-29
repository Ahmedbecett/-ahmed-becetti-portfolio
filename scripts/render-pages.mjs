// Static portfolio renderer. `data/projects.json` is the single source of truth
// for localized project cards, technology/platform facts, links and app schema.
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { generateDiscovery } from './discovery.mjs';
import { renderAnalytics } from './analytics-render.mjs';

const LANGS = ['en', 'ar', 'fr'];
const FILES = { en: 'public/index.html', ar: 'public/ar/index.html', fr: 'public/fr/index.html' };
const LANG_PATH = { en: '/', ar: '/ar/', fr: '/fr/' };
const LOCALE = { en: 'en_US', ar: 'ar_DZ', fr: 'fr_FR' };

const TEXT = {
  en: {
    role: 'Independent Software Developer &amp; Technology Entrepreneur',
    title: 'Ahmed Becetti | Independent Software Developer &amp; Technology Entrepreneur',
    description: 'The official portfolio of Ahmed Becetti, an independent software developer and technology entrepreneur in Algeria. Explore software for Windows, Android and the web, project details and verified public destinations.',
    teamNote: 'Every line of code here is written and maintained by Ahmed personally.',
    featuredKicker: 'Selected work', featuredTitle: 'Projects in focus', featuredIntro: 'Explore three projects across security, AI and interactive gaming.', featuredLink: 'Explore the project', caseTitle: 'Project overview',
    aboutKicker: 'Profile',
    aboutTitle: 'About Ahmed Becetti',
    aboutOne: 'Ahmed Becetti is an independent software developer, technology entrepreneur and founder of software projects based in Algeria. His work spans Windows, Android and web software, with projects across cybersecurity, AI, communication, utilities and interactive media.',
    aboutTwo: 'The portfolio below brings his projects together in one place. Each profile distinguishes documented details from information not yet supplied and links only to specific available destinations.',
    terminalRole: 'Ahmed Becetti — Independent Software Developer & Technology Entrepreneur',
    terminalStack: 'C# · .NET 8 · Kotlin · TypeScript · YARA\nWindows · Android · Web · PostgreSQL · Gemini',
    location: 'Location', profession: 'Profession', specialties: 'Technologies documented in the portfolio',
    locationValue: 'Algeria', professionValue: 'Independent Software Developer & Technology Entrepreneur',
    specialtiesValue: 'C#, .NET, WinUI 3, Kotlin, Jetpack Compose, TypeScript, Next.js, Node.js, NestJS, WebRTC and Unity 3D',
    navLanguage: 'Choose language',
    languageNames: { en: 'English', ar: 'Arabic', fr: 'French' },
    languageShort: { en: 'EN', ar: 'عربي', fr: 'FR' },
    switchTo: 'Switch language to', current: 'Current language',
    projectsKicker: 'Portfolio', projectsTitle: 'Applications &amp; projects',
    projectsIntro: 'Explore software projects by Ahmed Becetti across desktop, Android and browser experiences. Each card summarizes documented capabilities, technology, platform and development status; links are shown only when a public destination is available.',
    skillsKicker: 'Expertise', skillsTitle: 'Technologies & areas of work',
    skillsIntro: 'Technology names below are drawn from the documented project stacks; application-specific details are shown on each project card.',
    skillsTechTitle: 'Languages & frameworks', skillsDomainTitle: 'Platforms & technical areas',
    skillsTech: ['C#', '.NET', 'WinUI 3', 'Kotlin', 'Jetpack Compose', 'TypeScript', 'React', 'Next.js', 'Node.js', 'NestJS', 'JavaScript', 'HTML5'],
    skillsDomains: ['Windows', 'Android', 'Web applications', 'Telegram Mini Apps', 'WebRTC', 'Unity 3D', 'PostgreSQL', 'Room database', 'Cybersecurity', 'AI-oriented tools', 'Local-network utilities', 'Interactive media'],
    count: (n) => `${n} projects`,
    moreRepositories: 'Ahmed Becetti’s GitHub profile includes additional repositories that can be added after their official project details are confirmed.',
    allRepositories: 'Browse all GitHub repositories',
    purpose: 'Purpose', capabilities: 'Documented capabilities', technologies: 'Technology stack', platforms: 'Supported platforms', status: 'Development status',
    moreDetails: 'Explore project details', closeDetails: 'Hide project details', notSpecified: 'Not specified by the project owner',
    labels: { website: 'Official website', mirror: 'Mirror site', store: 'Microsoft Store', download: 'Download APK', source: 'Source code', release: 'Release information', listing: 'Project listing' },
    screenshots: 'Project media', videosTitle: 'Project videos', openVideo: 'Open video',
    footerLanguage: { en: 'English version', ar: 'النسخة العربية', fr: 'Version française' },
    schemaJob: 'Independent Software Developer & Technology Entrepreneur',
    schemaDescription: 'Ahmed Becetti is an independent software developer and technology entrepreneur in Algeria. His portfolio documents applications and projects for Windows, Android and the web.',
    schemaKnows: ['Software development', 'Software engineering', 'Cybersecurity', 'Artificial intelligence', 'Android development', 'Windows applications', 'Web applications', 'C#', '.NET', 'Kotlin', 'TypeScript', 'WebRTC'],
  },
  ar: {
    role: 'مطوّر برمجيات مستقل ورائد أعمال تقني',
    title: 'Ahmed Becetti | مطوّر برمجيات مستقل ورائد أعمال تقني',
    description: 'الموقع الرسمي لـ Ahmed Becetti، مطوّر برمجيات مستقل ورائد أعمال تقني في الجزائر. اكتشف مشاريعه وتطبيقاته لأنظمة Windows وAndroid والويب وروابطها العامة الموثّقة.',
    teamNote: 'كل سطر شيفرة هنا كتبه أحمد وأدرجه بنفسه.',
    featuredKicker: 'أعمال مختارة', featuredTitle: 'مشاريع مختارة', featuredIntro: 'تعرّف على ثلاثة مشاريع في الأمن والذكاء الاصطناعي والألعاب التفاعلية.', featuredLink: 'استكشف المشروع', caseTitle: 'نظرة على المشروع',
    aboutKicker: 'الملف الشخصي',
    aboutTitle: 'نبذة عن Ahmed Becetti',
    aboutOne: 'Ahmed Becetti مطوّر برمجيات مستقل ورائد أعمال تقني ومؤسس مشاريع برمجية من الجزائر. تشمل أعماله برامج لأنظمة Windows وAndroid والويب، ومشاريع في الأمن السيبراني والذكاء الاصطناعي والاتصال والأدوات المساعدة والوسائط التفاعلية.',
    aboutTwo: 'تجمع المحفظة أدناه مشاريعه في مكان واحد، وتفصل بطاقاتها بين التفاصيل الموثّقة والمعلومات غير المتاحة، مع روابط للوجهات العامة المحددة فقط.',
    terminalRole: 'Ahmed Becetti — مطوّر برمجيات مستقل ورائد أعمال تقني',
    terminalStack: 'C# · .NET 8 · Kotlin · TypeScript · YARA\nWindows · Android · الويب · PostgreSQL · Gemini',
    location: 'الموقع', profession: 'المهنة', specialties: 'تقنيات موثّقة ضمن المشاريع',
    locationValue: 'الجزائر', professionValue: 'مطوّر برمجيات مستقل ورائد أعمال تقني',
    specialtiesValue: 'C# و.NET وWinUI 3 وKotlin وJetpack Compose وTypeScript وNext.js وNode.js وNestJS وWebRTC وUnity 3D',
    navLanguage: 'اختيار اللغة',
    languageNames: { en: 'الإنجليزية', ar: 'العربية', fr: 'الفرنسية' },
    languageShort: { en: 'EN', ar: 'عربي', fr: 'FR' },
    switchTo: 'التبديل إلى', current: 'اللغة الحالية',
    projectsKicker: 'الأعمال', projectsTitle: 'التطبيقات والمشاريع',
    projectsIntro: 'استكشف مشاريع Ahmed Becetti البرمجية لأنظمة الحاسوب وAndroid والويب. تلخّص كل بطاقة القدرات والتقنيات والمنصات وحالة التطوير الموثّقة؛ ولا نعرض الروابط إلا عند توفر وجهة عامة محددة.',
    skillsKicker: 'المهارات', skillsTitle: 'التقنيات ومجالات العمل',
    skillsIntro: 'أسماء التقنيات أدناه مأخوذة من مكدسات المشاريع الموثّقة؛ وتعرض كل بطاقة تفاصيل التطبيق المعني.',
    skillsTechTitle: 'اللغات وأطر العمل', skillsDomainTitle: 'المنصات والمجالات التقنية',
    skillsTech: ['C#', '.NET', 'WinUI 3', 'Kotlin', 'Jetpack Compose', 'TypeScript', 'React', 'Next.js', 'Node.js', 'NestJS', 'JavaScript', 'HTML5'],
    skillsDomains: ['Windows', 'Android', 'تطبيقات الويب', 'Telegram Mini Apps', 'WebRTC', 'Unity 3D', 'PostgreSQL', 'قاعدة Room', 'الأمن السيبراني', 'أدوات الذكاء الاصطناعي', 'أدوات الشبكات المحلية', 'الوسائط التفاعلية'],
    count: (n) => `${n} مشاريع`,
    moreRepositories: 'يحتوي ملف Ahmed Becetti على GitHub على مستودعات إضافية لا تُضاف إلا بعد تأكيد تفاصيلها الرسمية.',
    allRepositories: 'تصفّح جميع مستودعات GitHub',
    purpose: 'الغرض', capabilities: 'القدرات الموثّقة', technologies: 'التقنيات', platforms: 'المنصات المدعومة', status: 'حالة التطوير',
    moreDetails: 'استكشف تفاصيل المشروع', closeDetails: 'إخفاء تفاصيل المشروع', notSpecified: 'لم يحددها صاحب المشروع',
    labels: { website: 'الموقع الرسمي', mirror: 'الموقع البديل', store: 'Microsoft Store', download: 'تنزيل APK', source: 'الشيفرة المصدرية', release: 'معلومات الإصدار', listing: 'صفحة المشروع' },
    screenshots: 'وسائط المشروع', videosTitle: 'فيديوهات المشروع', openVideo: 'فتح الفيديو',
    footerLanguage: { en: 'النسخة الإنجليزية', ar: 'النسخة العربية', fr: 'النسخة الفرنسية' },
    schemaJob: 'مطوّر برمجيات مستقل ورائد أعمال تقني',
    schemaDescription: 'Ahmed Becetti مطوّر برمجيات مستقل ورائد أعمال تقني من الجزائر. توثّق محفظته مشاريع لأنظمة Windows وAndroid والويب.',
    schemaKnows: ['تطوير البرمجيات', 'هندسة البرمجيات', 'الأمن السيبراني', 'الذكاء الاصطناعي', 'تطوير Android', 'تطبيقات Windows', 'تطبيقات الويب', 'C#', '.NET', 'Kotlin', 'TypeScript', 'WebRTC'],
  },
  fr: {
    role: 'Développeur logiciel indépendant &amp; entrepreneur technologique',
    title: 'Ahmed Becetti | Développeur indépendant &amp; entrepreneur technologique',
    description: 'Le portfolio officiel d’Ahmed Becetti, développeur logiciel indépendant et entrepreneur technologique en Algérie. Découvrez ses projets Windows, Android et Web, leurs détails et leurs destinations publiques vérifiées.',
    teamNote: 'Chaque ligne de code ici est écrite et maintenue par Ahmed lui-même.',
    featuredKicker: 'Sélection', featuredTitle: 'Projets à découvrir', featuredIntro: 'Trois projets en sécurité, intelligence artificielle et jeux interactifs.', featuredLink: 'Découvrir le projet', caseTitle: 'Présentation du projet',
    aboutKicker: 'Profil',
    aboutTitle: 'À propos d’Ahmed Becetti',
    aboutOne: 'Ahmed Becetti est développeur logiciel indépendant, entrepreneur technologique et fondateur de projets logiciels en Algérie. Ses projets couvrent Windows, Android et le Web, notamment la cybersécurité, l’IA, la communication, les utilitaires et les médias interactifs.',
    aboutTwo: 'Le portfolio ci-dessous rassemble ses projets. Chaque fiche distingue les informations documentées des éléments non fournis et ne propose que des destinations publiques précises.',
    terminalRole: 'Ahmed Becetti — Développeur logiciel indépendant et entrepreneur technologique',
    terminalStack: 'C# · .NET 8 · Kotlin · TypeScript · YARA\nWindows · Android · Web · PostgreSQL · Gemini',
    location: 'Localisation', profession: 'Profession', specialties: 'Technologies documentées dans le portfolio',
    locationValue: 'Algérie', professionValue: 'Développeur logiciel indépendant & entrepreneur technologique',
    specialtiesValue: 'C#, .NET, WinUI 3, Kotlin, Jetpack Compose, TypeScript, Next.js, Node.js, NestJS, WebRTC et Unity 3D',
    navLanguage: 'Choisir la langue',
    languageNames: { en: 'anglais', ar: 'arabe', fr: 'français' },
    languageShort: { en: 'EN', ar: 'عربي', fr: 'FR' },
    switchTo: 'Passer en', current: 'Langue actuelle',
    projectsKicker: 'Portfolio', projectsTitle: 'Applications &amp; projets',
    projectsIntro: 'Découvrez les projets logiciels d’Ahmed Becetti pour ordinateur, Android et navigateur. Chaque fiche résume les capacités documentées, les technologies, les plateformes et l’état du projet ; les liens ne sont affichés que lorsqu’une destination publique est disponible.',
    skillsKicker: 'Expertise', skillsTitle: 'Technologies & domaines de travail',
    skillsIntro: 'Les technologies ci-dessous proviennent des stacks documentées des projets ; chaque fiche détaille celles de l’application concernée.',
    skillsTechTitle: 'Langages & frameworks', skillsDomainTitle: 'Plateformes & domaines techniques',
    skillsTech: ['C#', '.NET', 'WinUI 3', 'Kotlin', 'Jetpack Compose', 'TypeScript', 'React', 'Next.js', 'Node.js', 'NestJS', 'JavaScript', 'HTML5'],
    skillsDomains: ['Windows', 'Android', 'Applications Web', 'Telegram Mini Apps', 'WebRTC', 'Unity 3D', 'PostgreSQL', 'Base Room', 'Cybersécurité', 'Outils liés à l’IA', 'Utilitaires réseau local', 'Médias interactifs'],
    count: (n) => `${n} projets`,
    moreRepositories: 'Le profil GitHub d’Ahmed Becetti contient d’autres dépôts, qui ne seront ajoutés qu’après confirmation de leurs informations officielles.',
    allRepositories: 'Voir tous les dépôts GitHub',
    purpose: 'Objectif', capabilities: 'Capacités documentées', technologies: 'Technologies', platforms: 'Plateformes prises en charge', status: 'État du développement',
    moreDetails: 'Découvrir les détails du projet', closeDetails: 'Masquer les détails du projet', notSpecified: 'Non précisé par le responsable du projet',
    labels: { website: 'Site officiel', mirror: 'Site miroir', store: 'Microsoft Store', download: 'Télécharger l’APK', source: 'Code source', release: 'Informations de version', listing: 'Fiche du projet' },
    screenshots: 'Médias du projet', videosTitle: 'Vidéos du projet', openVideo: 'Ouvrir la vidéo',
    footerLanguage: { en: 'Version anglaise', ar: 'Version arabe', fr: 'Version française' },
    schemaJob: 'Développeur logiciel indépendant et entrepreneur technologique',
    schemaDescription: 'Ahmed Becetti est développeur logiciel indépendant et entrepreneur technologique en Algérie. Son portfolio documente des projets Windows, Android et Web.',
    schemaKnows: ['Développement logiciel', 'Génie logiciel', 'Cybersécurité', 'Intelligence artificielle', 'Développement Android', 'Applications Windows', 'Applications Web', 'C#', '.NET', 'Kotlin', 'TypeScript', 'WebRTC'],
  },
};

// Acquisition status is separate from the application catalog. Unlisted projects
// remain unconfirmed rather than being represented as for sale or not for sale.
const BUSINESS = {
  en: { kicker: 'Business & partnerships', title: 'Business Opportunities & Acquisitions', intro: 'Explore confirmed acquisition opportunities or get in touch about partnerships, technical collaboration and investment.', available: 'Available for acquisition', notForSale: 'Not for sale', unknown: 'Acquisition status not specified', development: 'Development progress', assets: 'Source code & intellectual property', listing: 'View acquisition listing', repository: 'View public repository', project: 'Explore project details', inquiry: 'Discuss an opportunity', scope: 'Other projects have no confirmed acquisition status; please inquire rather than assume they are for sale or not for sale.' },
  ar: { kicker: 'الأعمال والشراكات', title: 'فرص الأعمال والاستحواذ', intro: 'استكشف فرص استحواذ مؤكدة أو تواصل بشأن الشراكات والتعاون التقني والاستثمار.', available: 'متاح للاستحواذ', notForSale: 'غير معروض للبيع', unknown: 'حالة الاستحواذ غير محددة', development: 'تقدم التطوير', assets: 'الشيفرة المصدرية والملكية الفكرية', listing: 'عرض صفحة الاستحواذ', repository: 'عرض المستودع العام', project: 'استكشف تفاصيل المشروع', inquiry: 'ناقش فرصة عمل', scope: 'لم تُؤكّد حالة الاستحواذ للمشاريع الأخرى؛ يرجى الاستفسار بدلًا من افتراض أنها معروضة للبيع أو غير معروضة.' },
  fr: { kicker: 'Affaires & partenariats', title: 'Opportunités commerciales & acquisitions', intro: 'Découvrez les opportunités d’acquisition confirmées ou contactez-moi pour un partenariat, une collaboration technique ou un investissement.', available: 'Disponible à l’acquisition', notForSale: 'Non disponible à la vente', unknown: 'Statut d’acquisition non précisé', development: 'Avancement du développement', assets: 'Code source et propriété intellectuelle', listing: 'Voir l’annonce', repository: 'Voir le dépôt public', project: 'Découvrir le projet', inquiry: 'Discuter d’une opportunité', scope: 'Le statut des autres projets n’est pas confirmé ; renseignez-vous plutôt que de supposer qu’ils sont ou non à vendre.' },
};

// "DIGITAL UNIVERSE" layer: the unified three-pillar identity shown above the
// existing portfolio sections. Copy is localized and drawn only from existing
// real data (profile, the application catalog and the GameVerse store).
const UNIVERSE_TEXT = {
  en: {
    kicker: 'Digital Universe',
    title: 'One universe · three pillars',
    intro: 'A single digital universe uniting the personal profile, the software center and the gaming store.',
    profile: { title: 'Personal Profile', tagline: 'Identity & craft', name: 'Name', role: 'Role', bio: 'Profile', stats: 'By the numbers', explore: 'Full profile' },
    apps: { title: 'Applications', tagline: 'Software Center', core: 'Core applications', viewAll: 'View all projects', explore: 'Explore' },
    game: { title: 'GAMEVERSE', tagline: 'Gaming Universe', store: 'Gaming store', featured: 'Featured', playNow: 'PLAY NOW', browse: 'Browse the store', cats: ['Original titles', 'Open-source downloads', 'Web classics'] },
    robot: { speak: 'Hear the robot welcome', welcome: "Welcome to Ahmed Becetti's Digital Universe." },
    sound: { on: 'Sound on', off: 'Sound off', toggle: 'Toggle sound' },
    stats: { projects: 'Projects', games: 'Games', platforms: 'Platforms' },
  },
  ar: {
    kicker: 'الكون الرقمي',
    title: 'كون واحد · ثلاث ركائز',
    intro: 'كون رقمي واحد يجمع بين الملف الشخصي ومركز البرمجيات ومتجر الألعاب.',
    profile: { title: 'الملف الشخصي', tagline: 'الهوية والحرفية', name: 'الاسم', role: 'الدور', bio: 'نبذة', stats: 'الأرقام', explore: 'الملف الكامل' },
    apps: { title: 'التطبيقات', tagline: 'مركز البرمجيات', core: 'التطبيقات الأساسية', viewAll: 'عرض كل المشاريع', explore: 'استكشف' },
    game: { title: 'GAMEVERSE', tagline: 'كون الألعاب', store: 'متجر الألعاب', featured: 'مميز', playNow: 'العب الآن', browse: 'تصفّح المتجر', cats: ['ألعاب أصلية', 'تنزيل مفتوح المصدر', 'كلاسيكيات الويب'] },
    robot: { speak: 'استمع لترحيب الروبوت', welcome: 'مرحبًا بك في الكون الرقمي لأحمد بكتي.' },
    sound: { on: 'الصوت مفعّل', off: 'الصوت متوقف', toggle: 'تبديل الصوت' },
    stats: { projects: 'المشاريع', games: 'الألعاب', platforms: 'المنصات' },
  },
  fr: {
    kicker: 'Universe numérique',
    title: 'Un universe · trois piliers',
    intro: 'Un universe numérique unique unissant le profil, le centre logiciel et la boutique de jeux.',
    profile: { title: 'Profil personnel', tagline: 'Identité & savoir-faire', name: 'Nom', role: 'Rôle', bio: 'Profil', stats: 'En chiffres', explore: 'Profil complet' },
    apps: { title: 'Applications', tagline: 'Centre logiciel', core: 'Applications clés', viewAll: 'Voir tous les projets', explore: 'Découvrir' },
    game: { title: 'GAMEVERSE', tagline: 'Universe du jeu', store: 'Boutique de jeux', featured: 'À la une', playNow: 'JOUER', browse: 'Parcourir la boutique', cats: ['Titres originaux', 'Téléchargements libres', 'Classiques web'] },
    robot: { speak: 'Écouter le robot', welcome: "Bienvenue dans l'universe numérique d'Ahmed Becetti." },
    sound: { on: 'Son activé', off: 'Son coupé', toggle: 'Basculer le son' },
    stats: { projects: 'Projets', games: 'Jeux', platforms: 'Plateformes' },
  },
};

const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const escapeJsonForHtml = (value) => JSON.stringify(value, null, 2).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
const escRe = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function projectLink(project, lang, text) {
  const kind = { website: 'website', mirror: 'mirror', store: 'store', download: 'download', source: 'source', release: 'release', listing: 'listing' };
  return (project.links || []).map((link) => {
    if (!kind[link.kind] || !/^https:\/\//i.test(link.url)) throw new Error(`Invalid project link for ${project.slug}`);
    // Project stores are not necessarily Microsoft Store listings.
    const label = link.kind === 'store' && new URL(link.url).hostname !== 'apps.microsoft.com'
      ? { en: 'Store', ar: 'المتجر', fr: 'Boutique' }[lang]
      : text.labels[link.kind];
    return `<a class="project-link project-link--${kind[link.kind]}" href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(label)} — ${escapeHtml(project.name)}"><span>${escapeHtml(label)}</span><svg class="i flip" aria-hidden="true"><use href="#i-out"/></svg></a>`;
  }).join('\n');
}

function renderProjectCover(project, lang) {
  const cover = project.cover;
  if (!cover) throw new Error(`Missing project cover for ${project.slug}`);
  if (!cover.src?.startsWith('/') || !cover.alt?.[lang]) throw new Error(`Incomplete or non-local project cover for ${project.slug}`);
  if (!['cover', 'contain'].includes(cover.fit || 'cover')) throw new Error(`Unsupported cover fit for ${project.slug}`);
  const fitClass = (cover.fit || 'cover') === 'contain' ? ' project-cover--contain' : '';
  return `<figure class="project-cover${fitClass}"><a href="${escapeHtml(cover.src)}" target="_blank" rel="noopener noreferrer"><img src="${escapeHtml(cover.src)}" alt="${escapeHtml(cover.alt[lang])}" loading="lazy" decoding="async"></a></figure>`;
}

function renderScreenshotGallery(project, lang, text) {
  const screenshots = project.screenshots || [];
  if (!screenshots.length) return '';
  return `<div class="project-gallery"><h4>${escapeHtml(text.screenshots)}</h4><div class="project-gallery-grid">${screenshots.map((shot) => {
    if (!shot.src || !shot.caption?.[lang] || !shot.alt?.[lang]) throw new Error(`Incomplete project image entry for ${project.slug}`);
    if (!shot.src.startsWith('/')) throw new Error(`Project image must be a local path for ${project.slug}`);
    return `<figure><a href="${escapeHtml(shot.src)}" target="_blank" rel="noopener noreferrer"><img src="${escapeHtml(shot.src)}" alt="${escapeHtml(shot.alt[lang])}" loading="lazy" decoding="async"></a><figcaption>${escapeHtml(shot.caption[lang])}</figcaption></figure>`;
  }).join('')}</div></div>`;
}

function renderVideoGallery(project, lang, text) {
  const videos = project.videos || [];
  if (!videos.length) return '';
  const cards = videos.map((video) => {
    const title = video.title?.[lang];
    if (!title || !(video.provider === 'local' ? /^\/assets\/projects\/[a-z0-9-]+\/[a-z0-9-]+\.mp4$/.test(video.src || '') : /^https:\/\//i.test(video.src || ''))) throw new Error(`Incomplete or insecure video entry for ${project.slug}`);
    if (video.poster && !video.poster.startsWith('/')) throw new Error(`Video poster must be a local path for ${project.slug}`);
    let media;
    let openUrl;
    if (video.provider === 'drive' || video.provider === 'local') {
      media = `<video controls playsinline preload="none" poster="${escapeHtml(video.poster || '')}" aria-label="${escapeHtml(title)}"><source src="${escapeHtml(video.src)}" type="video/mp4"><a href="${escapeHtml(video.src)}" target="_blank" rel="noopener noreferrer">${escapeHtml(text.openVideo)}</a></video>`;
      openUrl = video.src;
    } else if (video.provider === 'youtube') {
      if (!/^https:\/\/www\.youtube-nocookie\.com\/embed\/[A-Za-z0-9_-]+$/.test(video.src) || !/^https:\/\/www\.youtube\.com\/watch\?v=[A-Za-z0-9_-]+$/.test(video.watchUrl || '')) throw new Error(`Invalid YouTube embed for ${project.slug}`);
      media = `<iframe src="${escapeHtml(video.src)}" title="${escapeHtml(title)}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`;
      openUrl = video.watchUrl;
    } else {
      throw new Error(`Unsupported video provider for ${project.slug}`);
    }
    return `<figure class="project-video"><div class="project-video-frame">${media}</div><figcaption><span>${escapeHtml(title)}</span><a href="${escapeHtml(openUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(text.openVideo)}</a></figcaption></figure>`;
  }).join('');
  return `<div class="project-video-gallery"><h4>${escapeHtml(text.videosTitle)}</h4><div class="project-video-grid">${cards}</div></div>`;
}

function renderProject(project, lang, text, acquisitions) {
  const name = escapeHtml(project.name);
  const titleId = `project-title-${project.slug}`;
  const platforms = project.platforms[lang]?.length ? project.platforms[lang] : [text.notSpecified];
  const technologies = project.technologies?.length ? project.technologies : [text.notSpecified];
  const quickTags = [...(project.technologies || []).slice(0, 3)];
  if (!quickTags.length && platforms[0] !== text.notSpecified) quickTags.push(platforms[0]);
  const distinctIcon = project.icon && project.icon !== project.cover?.src;
  const icon = distinctIcon
    ? `<img src="${escapeHtml(project.icon)}" width="64" height="64" alt="" loading="lazy" decoding="async">`
    : `<span class="project-monogram">${escapeHtml(project.initials)}</span>`;
  const tags = quickTags.length ? `<ul class="tags" aria-label="${escapeHtml(text.technologies)}">${quickTags.map((tag) => `<li>${escapeHtml(tag)}</li>`).join('')}</ul>` : '';
  const featureList = project.features[lang].map((feature) => `<li>${escapeHtml(feature)}</li>`).join('');
  const linkMarkup = projectLink(project, lang, text);
  const videoGallery = renderVideoGallery(project, lang, text);
  const acquisitionStatus = acquisitions[project.slug]?.status || 'unknown';
  const saleLabel = BUSINESS[lang][{ available: 'available', not_for_sale: 'notForSale', unknown: 'unknown' }[acquisitionStatus]];
  const featuredClass = project.featured ? ' project--featured' : '';

  return `<article id="${escapeHtml(project.slug)}" class="project project--${escapeHtml(project.accent)}${featuredClass} reveal" aria-labelledby="${titleId}">
  <div class="project-top">
    <div class="project-icon" aria-hidden="true">${icon}</div>
    <div class="project-heading"><span class="project-cat">${escapeHtml(project.category[lang])}</span><h3 id="${titleId}">${name}</h3></div>
  </div>
  ${renderProjectCover(project, lang)}
  <p class="project-summary">${escapeHtml(project.description[lang])}</p>
  <p class="sale-status sale-status--${escapeHtml(acquisitionStatus)}">${escapeHtml(saleLabel)}</p>
  ${tags}
  <details class="project-details">
    <summary><span>${escapeHtml(text.moreDetails)}</span><svg class="i detail-chevron" aria-hidden="true"><use href="#i-arrow"/></svg></summary>
    <div class="project-detail-body">
      ${['becetti-security', 'nexora-ai', 'gameverse'].includes(project.slug) ? `<h4 class="case-title">${escapeHtml(text.caseTitle)}</h4>` : ''}
      <div class="project-purpose"><span class="detail-label">${escapeHtml(text.purpose)}</span><p>${escapeHtml(project.purpose[lang])}</p></div>
      <div class="project-capabilities"><h4>${escapeHtml(text.capabilities)}</h4><ul class="feature-list">${featureList}</ul></div>
      ${renderScreenshotGallery(project, lang, text)}
      ${videoGallery}
      <dl class="project-specs">
        <div><dt>${escapeHtml(text.technologies)}</dt><dd><ul class="spec-tags">${technologies.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul></dd></div>
        <div><dt>${escapeHtml(text.platforms)}</dt><dd><ul class="spec-tags">${platforms.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul></dd></div>
        <div><dt>${escapeHtml(text.status)}</dt><dd>${escapeHtml(project.status[lang])}</dd></div>
      </dl>
    </div>
  </details>
  ${linkMarkup ? `<div class="project-actions">${linkMarkup}</div>` : ''}
</article>`;
}

function renderFeatured(projects, lang, text) {
  const chosen = ['becetti-security', 'nexora-ai', 'gameverse'].map((slug) => {
    const project = projects.find((item) => item.slug === slug);
    if (!project) throw new Error(`Missing featured project: ${slug}`);
    return `<article class="featured-card"><img src="${escapeHtml(project.cover.src)}" alt="${escapeHtml(project.cover.alt[lang])}" loading="lazy" decoding="async"><div><span class="featured-category">${escapeHtml(project.category[lang])}</span><h3>${escapeHtml(project.name)}</h3><p>${escapeHtml(project.purpose[lang])}</p><p class="featured-tech">${escapeHtml(project.technologies.slice(0, 3).join(' · '))}</p><a href="#${escapeHtml(project.slug)}">${escapeHtml(text.featuredLink)} <span aria-hidden="true">↗</span></a></div></article>`;
  }).join('');
  return `<section class="section featured-section" id="featured" aria-labelledby="featured-title"><div class="section-head reveal"><span class="kicker">${escapeHtml(text.featuredKicker)}</span><h2 id="featured-title">${escapeHtml(text.featuredTitle)}</h2><p>${escapeHtml(text.featuredIntro)}</p></div><div class="featured-grid reveal" data-stagger>${chosen}</div></section>`;
}

function renderProjects(projects, lang, text, acquisitions) {
  const cards = projects.map((project) => renderProject(project, lang, text, acquisitions)).join('\n');
  const countLabel = escapeHtml(text.count(projects.length));
  return `<section id="projects" class="section" aria-labelledby="projects-title">
  <div class="section-head reveal">
    <span class="kicker">${escapeHtml(text.projectsKicker)}</span>
    <h2 id="projects-title">${text.projectsTitle}</h2>
    <p>${escapeHtml(text.projectsIntro)}</p>
    <span class="project-count">${countLabel}</span>
  </div>
  <div class="projects-grid reveal" data-stagger>${cards}
  </div>
  <div class="portfolio-note reveal">
    <p>${escapeHtml(text.moreRepositories)}</p>
    <a href="https://github.com/Ahmedbecett?tab=repositories" target="_blank" rel="noopener noreferrer">${escapeHtml(text.allRepositories)} <svg class="i flip" aria-hidden="true"><use href="#i-out"/></svg></a>
  </div>
</section>`;
}

function renderBusiness(projects, lang, acquisitions) {
  const t = BUSINESS[lang];
  const available = projects.filter((project) => acquisitions[project.slug]?.status === 'available');
  const cards = available.map((project) => {
    const details = acquisitions[project.slug];
    const listing = (project.links || []).find((link) => link.kind === 'listing');
    return `<article class="business-opportunity"><div class="business-art"><img src="${escapeHtml(project.cover.src)}" alt="${escapeHtml(project.cover.alt[lang])}" loading="lazy" decoding="async"></div><div class="business-content"><span class="sale-status sale-status--available">${escapeHtml(t.available)}</span><h3>${escapeHtml(project.name)}</h3><p>${escapeHtml(project.purpose[lang])}</p><ul class="business-features">${project.features[lang].slice(0, 3).map((feature) => `<li>${escapeHtml(feature)}</li>`).join('')}</ul><p class="business-tech">${escapeHtml(project.technologies.join(' · '))}</p><h4>${escapeHtml(t.development)}</h4><p>${escapeHtml(project.status[lang])}</p><h4>${escapeHtml(t.assets)}</h4><p>${escapeHtml(details.assetDetails[lang])}</p><div class="business-actions"><a href="#${escapeHtml(project.slug)}">${escapeHtml(t.project)} ↗</a>${listing ? `<a href="${escapeHtml(listing.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t.listing)} ↗</a>` : ''}${details.repository ? `<a href="${escapeHtml(details.repository)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t.repository)} ↗</a>` : ''}</div></div></article>`;
  }).join('');
  return `<section id="opportunities" class="section business-section" aria-labelledby="opportunities-title"><div class="section-head reveal"><span class="kicker">${escapeHtml(t.kicker)}</span><h2 id="opportunities-title">${escapeHtml(t.title)}</h2><p>${escapeHtml(t.intro)}</p></div><div class="business-grid reveal" data-stagger>${cards}</div><p class="business-scope">${escapeHtml(t.scope)}</p><a class="btn btn-primary" href="#inquiry">${escapeHtml(t.inquiry)} <span aria-hidden="true">↗</span></a></section>`;
}

function renderTerminal(text, projects) {
  const projectLines = projects.map((project) => `${project.slug}/`).reduce((lines, slug, index) => { if (index % 4 === 0) lines.push([]); lines[lines.length - 1].push(slug); return lines; }, []).map((line) => line.join('  ')).join('\n');
  return `<figure class="terminal reveal">
  <div class="terminal-bar"><span class="r"></span><span class="y"></span><span class="g"></span><em>ahmed@becetti: ~</em></div>
  <pre><code><span class="t-p">ahmed@becetti</span>:<span class="t-d">~</span>$ <span class="t-c">whoami</span>
<span class="t-o">${escapeHtml(text.terminalRole)}</span>
<span class="t-p">ahmed@becetti</span>:<span class="t-d">~</span>$ <span class="t-c">ls projects/</span>
<span class="t-h">${escapeHtml(projectLines)}</span>
<span class="t-p">ahmed@becetti</span>:<span class="t-d">~</span>$ <span class="t-c">cat stack.txt</span>
<span class="t-o">${escapeHtml(text.terminalStack)}</span>
<span class="t-p">ahmed@becetti</span>:<span class="t-d">~</span>$ <span class="cursor"></span></code></pre>
</figure>`;
}

function renderSkills(lang, text) {
  const codeTags = text.skillsTech.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
  const domainTags = text.skillsDomains.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
  return `<section id="skills" class="section" aria-labelledby="skills-title">
  <div class="section-head reveal">
    <span class="kicker">${escapeHtml(text.skillsKicker)}</span>
    <h2 id="skills-title">${escapeHtml(text.skillsTitle)}</h2>
    <p>${escapeHtml(text.skillsIntro)}</p>
  </div>
  <div class="skills-grid">
    <div class="skill-card reveal">
      <h3><svg class="i" aria-hidden="true"><use href="#i-code"/></svg>${escapeHtml(text.skillsTechTitle)}</h3>
      <ul class="chips">${codeTags}</ul>
    </div>
    <div class="skill-card reveal">
      <h3><svg class="i" aria-hidden="true"><use href="#i-layers"/></svg>${escapeHtml(text.skillsDomainTitle)}</h3>
      <ul class="chips">${domainTags}</ul>
    </div>
  </div>
</section>`;
}

// Three-pillar "DIGITAL UNIVERSE" grid: profile (left), applications
// (center) and GAMEVERSE gaming store (right). All content is drawn from the
// real project catalog and the real portrait/robot assets — nothing invented.
function renderUniverse(projects, lang, u) {
  const bySlug = (slug) => projects.find((item) => item.slug === slug);
  const portrait = '/images/ahmed-becetti.jpg';
  const socials = [
    { href: 'https://github.com/Ahmedbecett', icon: 'i-github', label: 'GitHub' },
    { href: 'https://www.linkedin.com/in/ahmed-becetti-90a64b311', icon: 'i-linkedin', label: 'LinkedIn' },
    { href: 'mailto:ahmedbecetti41@gmail.com', icon: 'i-mail', label: 'Email' },
    { href: 'tel:+213784302071', icon: 'i-phone', label: 'Phone' },
  ];
  const role = { en: 'Independent Software Developer &amp; Technology Entrepreneur', ar: 'مطوّر برمجيات مستقل وصاحب مشاريع تقنية', fr: 'Développeur logiciel indépendant et entrepreneur technologique' }[lang];
  const bio = { en: 'Independent software developer and technology entrepreneur specializing in software engineering, cybersecurity, AI, Android and interactive digital platforms.', ar: 'مطوّر برمجيات مستقل وصاحب مشاريع تقنية متخصص في هندسة البرمجيات والأمن السيبراني والذكاء الاصطناعي وتطبيقات Android والمنصات الرقمية التفاعلية.', fr: 'Développeur logiciel indépendant et entrepreneur technologique, spécialisé en ingénierie logicielle, cybersécurité, IA, applications Android et plateformes numériques interactives.' }[lang];

  // Pillar 1 — Personal Profile
  const socialLinks = socials.map((s) =>
    `<a class="u-social" href="${escapeHtml(s.href)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(s.label)}"><svg class="i" aria-hidden="true"><use href="#${s.icon}"/></svg></a>`
  ).join('');
  const profile = `<article class="u-pillar u-pillar--profile reveal" aria-labelledby="u-profile-title">
    <header class="u-pillar-head"><span class="u-tag">${escapeHtml(u.profile.tagline)}</span><h3 id="u-profile-title">${escapeHtml(u.profile.title)}</h3></header>
    <div class="u-profile-stage">
      <div class="u-portrait-frame"><span class="u-glow" aria-hidden="true"></span><img src="${portrait}" width="180" height="180" alt="Ahmed Becetti" loading="lazy" decoding="async"></div>
      <button type="button" class="u-robot" data-robot-speak aria-label="${escapeHtml(u.robot.speak)}">
        <img src="/assets/robot.gif" width="120" height="120" alt="" aria-hidden="true">
        <span class="u-robot-typed" data-text="${escapeHtml(u.robot.welcome)}">${escapeHtml(u.robot.welcome)}</span>
      </button>
    </div>
    <h4 class="u-name" lang="en" dir="ltr">AHMED BECETTI</h4>
    <p class="u-role">${role}</p>
    <p class="u-bio">${bio}</p>
    <div class="u-stats">
      <div class="u-stat"><span class="counter" data-to="${projects.length}">${projects.length}</span><span class="u-stat-label">${escapeHtml(u.stats.projects)}</span></div>
      <div class="u-stat"><span class="counter" data-to="52">52</span><span class="u-stat-label">${escapeHtml(u.stats.games)}</span></div>
      <div class="u-stat"><span class="u-stat-static">3</span><span class="u-stat-label">${escapeHtml(u.stats.platforms)}</span></div>
    </div>
    <div class="u-socials">${socialLinks}</div>
    <a class="u-link" href="#about">${escapeHtml(u.profile.explore)} <svg class="i flip" aria-hidden="true"><use href="#i-arrow"/></svg></a>
  </article>`;

  // Pillar 2 — Applications (Software Center): the four core applications.
  const coreSlugs = ['becetti-security', 'nexora-ai', 'aurix-ai', 'holocall'];
  const appCards = coreSlugs.map((slug) => {
    const p = bySlug(slug);
    if (!p) throw new Error(`Missing core application: ${slug}`);
    const tech = (p.technologies || []).slice(0, 3).join(' · ');
    return `<a class="u-app-card" href="#${escapeHtml(p.slug)}">
      <span class="u-app-icon" aria-hidden="true"><img src="${escapeHtml(p.icon)}" width="44" height="44" alt="" loading="lazy" decoding="async"></span>
      <span class="u-app-body"><span class="u-app-name">${escapeHtml(p.name)}</span><span class="u-app-cat">${escapeHtml(p.category[lang])}</span><span class="u-app-tech">${escapeHtml(tech || u.apps.explore)}</span></span>
      <span class="u-app-arrow" aria-hidden="true"><svg class="i flip" aria-hidden="true"><use href="#i-arrow"/></svg></span>
    </a>`;
  }).join('');
  const apps = `<article class="u-pillar u-pillar--apps reveal" aria-labelledby="u-apps-title">
    <header class="u-pillar-head"><span class="u-tag">${escapeHtml(u.apps.tagline)}</span><h3 id="u-apps-title">${escapeHtml(u.apps.title)}</h3></header>
    <p class="u-pillar-intro">${escapeHtml(u.apps.core)}</p>
    <div class="u-app-list">${appCards}</div>
    <a class="u-link" href="#projects">${escapeHtml(u.apps.viewAll)} <svg class="i flip" aria-hidden="true"><use href="#i-arrow"/></svg></a>
  </article>`;

  // Pillar 3 — GAMEVERSE (Gaming Universe): a store showcase, not just a link.
  const gv = bySlug('gameverse');
  if (!gv) throw new Error('Missing GameVerse project for the gaming store');
  const storeLink = (gv.links || []).find((l) => l.kind === 'store') || (gv.links || []).find((l) => l.kind === 'website');
  const playHref = storeLink ? storeLink.url : '#gameverse';
  const cats = u.game.cats.map((c) => `<span class="u-game-cat">${escapeHtml(c)}</span>`).join('');
  const game = `<article class="u-pillar u-pillar--game reveal" aria-labelledby="u-game-title">
    <header class="u-pillar-head"><span class="u-tag">${escapeHtml(u.game.tagline)}</span><h3 id="u-game-title">${escapeHtml(u.game.title)}</h3></header>
    <div class="u-game-cover"><img src="${escapeHtml(gv.cover.src)}" alt="${escapeHtml(gv.cover.alt[lang])}" loading="lazy" decoding="async"></div>
    <p class="u-pillar-intro">${escapeHtml(u.game.store)} · <span class="counter" data-to="52">52</span> ${escapeHtml(u.stats.games)}</p>
    <div class="u-game-cats">${cats}</div>
    <a class="u-play" href="${escapeHtml(playHref)}" target="_blank" rel="noopener noreferrer">${escapeHtml(u.game.playNow)} <svg class="i flip" aria-hidden="true"><use href="#i-arrow"/></svg></a>
    <a class="u-link" href="#gameverse">${escapeHtml(u.game.browse)} <svg class="i flip" aria-hidden="true"><use href="#i-arrow"/></svg></a>
  </article>`;

  return `<section class="universe-section" id="universe" aria-labelledby="u-title">
    <div class="section-head reveal">
      <span class="kicker">${escapeHtml(u.kicker)}</span>
      <h2 id="u-title">${escapeHtml(u.title)}</h2>
      <p>${escapeHtml(u.intro)}</p>
    </div>
    <div class="universe-grid reveal" data-stagger>
      ${profile}
      ${apps}
      ${game}
    </div>
  </section>`;
}

function languagePicker(lang, text) {
  return `<div class="lang-group" role="group" aria-label="${escapeHtml(text.navLanguage)}">${LANGS.map((code) => {
    const native = text.languageNames[code];
    const short = text.languageShort[code];
    if (code === lang) return `<span class="lang-switch is-current" lang="${code}" aria-current="page" aria-label="${escapeHtml(text.current)}: ${escapeHtml(native)}">${escapeHtml(short)}</span>`;
    const path = LANG_PATH[code];
    return `<a class="lang-switch" href="${path}" hreflang="${code}" lang="${code}" aria-label="${escapeHtml(text.switchTo)} ${escapeHtml(native)}" title="${escapeHtml(text.switchTo)} ${escapeHtml(native)}" onclick="try{localStorage.setItem('ab_lang','${code}')}catch(e){}">${escapeHtml(short)}</a>`;
  }).join('')}</div>`;
}

function languageRedirectScript() {
  return `<script id="ab-language-redirect">(function(){try{
var p=window.location.pathname;
if(p!=='/'&&p!='/index.html')return;
var target=null;
try{var saved=window.localStorage.getItem('ab_lang');if(['en','ar','fr'].indexOf(saved)>=0)target=saved;}catch(e){}
if(!target){var list=(navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||'en']);for(var i=0;i<list.length;i++){var code=String(list[i]||'').toLowerCase().split('-')[0];if(code==='ar'||code==='en'||code==='fr'){target=code;break;}}}
target=target||'fr';
var url=target==='en'?'/':'/'+target+'/';
if(window.location.pathname!==url)window.location.replace(url);
}catch(e){}})();</script>`;
}

function buildStructuredData(projects, lang, site, text) {
  const origin = site.origin.replace(/\/$/, '');
  const pageUrl = `${origin}${LANG_PATH[lang]}`;
  const personId = `${origin}/#person`;
  const websiteId = `${origin}/#website`;
  const pageId = `${pageUrl}#webpage`;
  const person = {
    '@type': 'Person',
    '@id': personId,
    name: 'Ahmed Becetti',
    givenName: 'Ahmed',
    familyName: 'Becetti',
    url: `${origin}/`,
    image: `${origin}/images/ahmed-becetti.jpg`,
    jobTitle: text.schemaJob,
    description: text.schemaDescription,
    email: 'mailto:ahmedbecetti41@gmail.com',
    telephone: '+213784302071',
    address: { '@type': 'PostalAddress', addressCountry: 'DZ' },
    homeLocation: { '@type': 'Country', name: lang === 'ar' ? 'الجزائر' : lang === 'fr' ? 'Algérie' : 'Algeria' },
    knowsAbout: text.schemaKnows,
    sameAs: ['https://github.com/Ahmedbecett', 'https://www.linkedin.com/in/ahmed-becetti-90a64b311', 'https://www.instagram.com/skanpo0', 'https://x.com/skanpo45199'],
  };
  const apps = projects.map((project) => {
    const app = {
      '@type': 'SoftwareApplication',
      '@id': `${pageUrl}#${project.slug}`,
      name: project.name,
      description: project.description[lang],
      applicationCategory: project.applicationCategory,
      url: `${pageUrl}#${project.slug}`,
      creator: { '@id': personId },
      isPartOf: { '@id': websiteId },
      inLanguage: lang,
      featureList: project.features[lang],
    };
    if (project.schemaOperatingSystem) app.operatingSystem = project.schemaOperatingSystem;
    if (project.version) app.softwareVersion = project.version;
    if (project.icon) app.image = `${origin}${project.icon}`;
    const downloads = project.links.filter((link) => link.kind === 'download');
    if (downloads.length) app.downloadUrl = downloads.map((link) => link.url);
    const publicLinks = project.links.filter((link) => ['website', 'mirror', 'store', 'source', 'release', 'listing'].includes(link.kind)).map((link) => link.url);
    if (publicLinks.length) app.sameAs = publicLinks;
    return app;
  });
  const isoDT = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d) ? `${d}T00:00:00+01:00` : d;
  const gameverse = projects.find((item) => item.slug === 'gameverse');
  const gameverseGame = gameverse ? {
    '@type': 'VideoGame',
    '@id': `${pageUrl}#gameverse-videogame`,
    name: gameverse.name,
    description: gameverse.description[lang],
    url: `${pageUrl}#gameverse`,
    creator: { '@id': personId },
    isPartOf: { '@id': websiteId },
    inLanguage: lang,
    applicationCategory: 'GameApplication',
    operatingSystem: gameverse.schemaOperatingSystem || undefined,
    featureList: gameverse.features[lang],
    sameAs: (gameverse.links || []).filter((l) => ['website', 'mirror', 'store'].includes(l.kind)).map((l) => l.url),
  } : null;
  const webpage = {
    '@type': 'ProfilePage',
    '@id': pageId,
    url: pageUrl,
    name: text.title.replace(/&amp;/g, '&'),
    description: text.description,
    inLanguage: lang,
    isPartOf: { '@id': websiteId },
    mainEntity: { '@id': personId },
    about: apps.map((app) => ({ '@id': app['@id'] })),
    primaryImageOfPage: { '@type': 'ImageObject', url: `${origin}/images/ahmed-becetti.jpg` },
    dateCreated: isoDT('2026-12-14'),
    dateModified: isoDT(site.updated),
  };
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': websiteId,
        url: `${origin}/`,
        name: 'Ahmed Becetti',
        inLanguage: LANGS,
        publisher: { '@id': personId },
      },
      webpage,
      person,
      ...apps,
      ...(gameverseGame ? [gameverseGame] : []),
    ],
  };
}

function replaceMeta(html, attribute, key, value) {
  const pattern = new RegExp(`<meta\\s+${attribute}="${escRe(key)}"\\s+content="[^"]*"\\s*\\/?\\s*>`, 'i');
  const tag = `<meta ${attribute}="${key}" content="${escapeHtml(value)}">`;
  if (pattern.test(html)) return html.replace(pattern, tag);
  return html.replace('</head>', `  ${tag}\n</head>`);
}

function updateSeo(html, lang, site, text, projects) {
  const origin = site.origin.replace(/\/$/, '');
  const pageUrl = `${origin}${LANG_PATH[lang]}`;
  const canonical = `<link rel="canonical" href="${pageUrl}">`;
  const alternates = [
    ['en', `${origin}/`], ['ar', `${origin}/ar/`], ['fr', `${origin}/fr/`], ['x-default', `${origin}/`],
  ].map(([code, url]) => `<link rel="alternate" hreflang="${code}" href="${url}">`).join('\n');

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${text.title}</title>`);
  html = replaceMeta(html, 'name', 'description', text.description);
  html = replaceMeta(html, 'name', 'author', 'Ahmed Becetti');
  html = replaceMeta(html, 'property', 'og:site_name', 'Ahmed Becetti');
  html = replaceMeta(html, 'property', 'og:title', text.title.replace(/&amp;/g, '&'));
  html = replaceMeta(html, 'property', 'og:description', text.description);
  html = replaceMeta(html, 'property', 'og:url', pageUrl);
  html = replaceMeta(html, 'property', 'og:image', `${origin}/og-image.png`);
  html = replaceMeta(html, 'property', 'og:image:alt', lang === 'ar' ? 'Ahmed Becetti — مطوّر برمجيات وصانع مستقل' : lang === 'fr' ? 'Ahmed Becetti — développeur indépendant et entrepreneur technologique' : 'Ahmed Becetti — Independent Software Developer & Technology Entrepreneur');
  html = replaceMeta(html, 'property', 'og:locale', LOCALE[lang]);
  html = replaceMeta(html, 'name', 'twitter:card', 'summary_large_image');
  html = replaceMeta(html, 'name', 'twitter:title', text.title.replace(/&amp;/g, '&'));
  html = replaceMeta(html, 'name', 'twitter:description', text.description);
  html = replaceMeta(html, 'name', 'twitter:image', `${origin}/og-image.png`);
  html = replaceMeta(html, 'name', 'color-scheme', 'light dark');

  html = html.replace(/[ \t]*<meta\s+name="theme-color"[^>]*>\s*/gi, '');
  html = html.replace('</head>', '  <meta name="theme-color" content="#060912" media="(prefers-color-scheme: dark)">\n  <meta name="theme-color" content="#f7f9fc" media="(prefers-color-scheme: light)">\n</head>');
  html = html.replace(/<meta\s+property="og:locale:alternate"[^>]*>\s*/gi, '');
  const altLocales = LANGS.filter((code) => code !== lang).map((code) => `  <meta property="og:locale:alternate" content="${LOCALE[code]}">`).join('\n');
  html = html.replace(/(<meta property="og:locale"[^>]*>)/, `$1\n${altLocales}`);
  html = html.replace(/<link\s+rel="canonical"[^>]*>\s*/i, `${canonical}\n${alternates}\n`);
  html = html.replace(/<link\s+rel="alternate"\s+hreflang="(?:en|ar|fr|x-default)"[^>]*>\s*/gi, '');
  // The prior replacement above may have removed the fresh alternates as well; reinsert them after canonical.
  html = html.replace(canonical, `${canonical}\n${alternates}`);

  html = html.replace(/<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">\s*<link rel="preconnect" href="https:\/\/fonts\.gstatic\.com" crossorigin>\s*<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com\/css2\?[^\"]*"[^>]*>\s*/i, '');
  html = html.replace(/<link\b(?=[^>]*\bdata-font-preload\b)[^>]*>\s*/gi, '');
  const fontFile = lang === 'ar' ? 'ibm-plex-sans-arabic-arabic-400-normal.woff2' : 'inter-latin-400-normal.woff2';
  const preload = `<link rel="preload" href="/assets/fonts/${fontFile}" as="font" type="font/woff2" crossorigin data-font-preload>\n`;
  html = html.replace('<link rel="stylesheet" href="/assets/site.css">', `${preload}<link rel="stylesheet" href="/assets/site.css">`);

  if (site.googleSearchConsoleVerification) {
    html = replaceMeta(html, 'name', 'google-site-verification', site.googleSearchConsoleVerification);
  } else {
    html = html.replace(/<meta\s+name="google-site-verification"[^>]*>\s*/gi, '');
  }
  const graph = buildStructuredData(projects, lang, site, text);
  html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/i, `<script type="application/ld+json">\n${escapeJsonForHtml(graph)}\n</script>`);
  return html;
}

function updatePage(html, lang, site, projects, acquisitions) {
  const text = TEXT[lang];
  html = html.replace(/<html\s+lang="[^"]+"\s+dir="[^"]+">/i, `<html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}">`);
  html = html.replace(/<p class="role">[\s\S]*?<\/p>/i, `<p class="role">${text.role}</p>`);
  html = html.replace(/<div class="lang-group"[\s\S]*?<\/div>/i, languagePicker(lang, text));
  html = html.replace(/<script id="ab-language-redirect">[\s\S]*?<\/script>|<script>\(function\(\)\{try\{var n=[\s\S]*?localStorage\.getItem\('ab_lang'\)[\s\S]*?<\/script>/i, languageRedirectScript());

  const aboutStart = html.indexOf('<div class="about-text reveal">');
  const figureStart = html.indexOf('<figure class="terminal', aboutStart);
  if (aboutStart >= 0 && figureStart > aboutStart) {
    const close = html.lastIndexOf('</div>', figureStart);
    const aboutBlock = `<div class="about-text reveal">
        <span class="kicker">${escapeHtml(text.aboutKicker)}</span>
        <h2 id="about-title">${escapeHtml(text.aboutTitle)}</h2>
        <p>${escapeHtml(text.aboutOne)}</p>
        <p>${escapeHtml(text.aboutTwo)}</p>
        <p><a href="${lang === 'en' ? '/about/' : `/${lang}/about/`}">${escapeHtml({en:'Read the full profile',ar:'اقرأ الملف الشخصي الكامل',fr:'Lire le profil complet'}[lang])}</a></p>
        <p>${escapeHtml(text.teamNote)}</p>
        <dl class="facts">
          <div class="fact"><dt>${escapeHtml(text.location)}</dt><dd>${escapeHtml(text.locationValue)}</dd></div>
          <div class="fact"><dt>${escapeHtml(text.profession)}</dt><dd>${escapeHtml(text.professionValue)}</dd></div>
          <div class="fact"><dt>${escapeHtml(text.specialties)}</dt><dd>${escapeHtml(text.specialtiesValue)}</dd></div>
        </dl>
      </div>`;
    html = html.slice(0, aboutStart) + aboutBlock + html.slice(close + '</div>'.length);
  }
  const terminalStart = html.indexOf('<figure class="terminal');
  const terminalEnd = terminalStart >= 0 ? html.indexOf('</figure>', terminalStart) : -1;
  if (terminalStart >= 0 && terminalEnd > terminalStart) html = html.slice(0, terminalStart) + renderTerminal(text, projects) + html.slice(terminalEnd + '</figure>'.length);
  // Inject the three-pillar "DIGITAL UNIVERSE" layer above the about section,
  // keeping every existing section intact below it. Strip every previously
  // rendered universe section first so repeated builds stay idempotent.
  let universeStart;
  while ((universeStart = html.indexOf('<section class="universe-section"')) >= 0) {
    const universeEnd = html.indexOf('</section>', universeStart);
    if (universeEnd <= universeStart) break;
    html = html.slice(0, universeStart) + html.slice(universeEnd + '</section>'.length);
  }
  const aboutSec = html.indexOf('<section id="about"');
  if (aboutSec >= 0) {
    html = html.slice(0, aboutSec).replace(/\s+$/, '\n\n  ') + renderUniverse(projects, lang, UNIVERSE_TEXT[lang]) + '\n\n  ' + html.slice(aboutSec);
  }
  html = html.replace(/<li><a href="#opportunities">[^<]*<\/a><\/li>/g, '');
  html = html.replace('<li><a href="#skills">', `<li><a href="#opportunities">${escapeHtml(BUSINESS[lang].title)}</a></li><li><a href="#skills">`);
  const sectionStart = html.indexOf('<section id="projects"');
  const skillsStart = html.indexOf('<section id="skills"', sectionStart);
  const contactStart = html.indexOf('<section id="contact"', skillsStart);
  if (sectionStart < 0 || skillsStart < 0 || contactStart < 0) throw new Error(`Could not locate portfolio section boundaries for ${lang}`);
  const featuredStart = html.indexOf('<section class="section featured-section"');
  if (featuredStart >= 0 && featuredStart < sectionStart) {
    const end = html.indexOf('</section>', featuredStart);
    if (end < 0) throw new Error(`Could not locate featured section end for ${lang}`);
    html = html.slice(0, featuredStart).replace(/\s+$/, '\n\n  ') + html.slice(end + '</section>'.length).replace(/^\s+/, '');
  }
  const projectOffset = html.indexOf('<section id="projects"');
  const adjustedSkills = html.indexOf('<section id="skills"', projectOffset);
  const adjustedContact = html.indexOf('<section id="contact"', adjustedSkills);
  html = html.slice(0, projectOffset) + renderFeatured(projects, lang, text) + '\n\n  ' + renderProjects(projects, lang, text, acquisitions) + '\n\n  ' + renderBusiness(projects, lang, acquisitions) + '\n\n  ' + renderSkills(lang, text) + '\n\n  ' + html.slice(adjustedContact);
  const discoveryHref = lang === 'en' ? '/discover/' : `/${lang}/discover/`;
  const discoveryLabel = { en: 'Discover projects', ar: 'اكتشاف المشاريع', fr: 'Découvrir les projets' }[lang];
  html = html.replace(/<li data-discovery-nav><a href="[^"]+">[^<]*<\/a><\/li>/g, '');
  html = html.replace('<li><a href="#skills">', `<li data-discovery-nav><a href="${discoveryHref}">${discoveryLabel}</a></li><li><a href="#skills">`);
  const insightsLabel = { en: 'Technology insights', ar: 'رؤى تقنية', fr: 'Regards sur la technologie' }[lang];
  const insightsHref = lang === 'en' ? '/insights/' : `/${lang}/insights/`;
  html = html.replace(/<li data-insights-nav><a href="[^"]+">[^<]*<\/a><\/li>/g, '');
  html = html.replace('<li><a href="#skills">', `<li data-insights-nav><a href="${insightsHref}">${insightsLabel}</a></li><li><a href="#skills">`);
  html = html.replace(/<li data-inquiry-nav><a href="[^"]+">[^<]*<\/a><\/li>/g, '');
  if (site.formspreeEndpoint) {
    const directHref = lang === 'en' ? '/inquire/' : `/${lang}/inquire/`;
    const directLabel = { en:'Direct inquiry', ar:'استفسار مباشر', fr:'Demande directe' }[lang];
    html = html.replace('<li><a href="#skills">', `<li data-inquiry-nav><a href="${directHref}">${directLabel}</a></li><li><a href="#skills">`);
  }
  html = updateSeo(html, lang, site, text, projects);
  return html.replace(/[ \t]+$/gm, '');
}

function validateProjects(projects) {
  const slugs = new Set();
  for (const project of projects) {
    if (!/^[a-z0-9-]+$/.test(project.slug) || slugs.has(project.slug)) throw new Error(`Invalid or duplicate project slug: ${project.slug}`);
    slugs.add(project.slug);
    if (!project.name || !project.initials || !project.accent || !project.description || !project.purpose || !project.features || !project.status) throw new Error(`Incomplete project data: ${project.slug}`);
    for (const lang of LANGS) {
      if (!project.category[lang] || !project.description[lang] || !project.purpose[lang] || !project.features[lang]?.length || !project.status[lang]) throw new Error(`Missing ${lang} text for ${project.slug}`);
    }
    if (!project.icon?.startsWith('/')) throw new Error(`Missing or non-local project icon for ${project.slug}`);
    if (!project.cover?.src?.startsWith('/') || !LANGS.every((lang) => project.cover.alt?.[lang])) throw new Error(`Missing or incomplete project cover for ${project.slug}`);
    if (project.cover.fit && !['cover', 'contain'].includes(project.cover.fit)) throw new Error(`Unsupported project cover fit for ${project.slug}`);
    for (const link of project.links || []) {
      if (!['website', 'mirror', 'store', 'download', 'source', 'release', 'listing'].includes(link.kind)) throw new Error(`Unsupported link kind for ${project.slug}`);
      if (!/^https:\/\//i.test(link.url)) throw new Error(`Non-HTTPS project link: ${project.slug}`);
    }
    for (const image of project.screenshots || []) {
      if (!image.src?.startsWith('/') || !LANGS.every((lang) => image.alt?.[lang] && image.caption?.[lang])) throw new Error(`Incomplete project image for ${project.slug}`);
    }
    for (const video of project.videos || []) {
      if (!LANGS.every((lang) => video.title?.[lang])) throw new Error(`Missing localized video title for ${project.slug}`);
      if (video.provider === 'local' && !new RegExp(`^/assets/projects/${project.slug}/[a-z0-9-]+\\.mp4$`).test(video.src || '')) throw new Error(`Invalid local video URL for ${project.slug}`);
      if (video.provider === 'drive' && !/^https:\/\//i.test(video.src || '')) throw new Error(`Invalid Drive video URL for ${project.slug}`);
      if (video.provider === 'youtube' && (!/^https:\/\/www\.youtube-nocookie\.com\/embed\/[A-Za-z0-9_-]+$/.test(video.src || '') || !/^https:\/\/www\.youtube\.com\/watch\?v=[A-Za-z0-9_-]+$/.test(video.watchUrl || ''))) throw new Error(`Invalid YouTube video for ${project.slug}`);
      if (!['drive', 'local', 'youtube'].includes(video.provider)) throw new Error(`Unsupported video provider for ${project.slug}`);
      if (video.poster && !video.poster.startsWith('/')) throw new Error(`Invalid video poster for ${project.slug}`);
    }
  }
  if (!projects.length) throw new Error('Project catalog is empty');
}

export async function generatePortfolioPages(root) {
  const site = JSON.parse(await readFile(path.join(root, 'data/site.json'), 'utf8'));
  const { projects } = JSON.parse(await readFile(path.join(root, 'data/projects.json'), 'utf8'));
  const acquisitions = JSON.parse(await readFile(path.join(root, 'data/acquisitions.json'), 'utf8'));
  for (const [slug, info] of Object.entries(acquisitions)) {
    if (!projects.some((project) => project.slug === slug) || !['available', 'not_for_sale', 'unknown'].includes(info.status)) throw new Error(`Invalid acquisition status for ${slug}`);
    if (info.status === 'available' && !LANGS.every((lang) => info.assetDetails?.[lang])) throw new Error(`Missing acquisition details for ${slug}`);
    if (info.repository && !/^https:\/\//i.test(info.repository)) throw new Error(`Invalid acquisition repository for ${slug}`);
  }
  if (!/^https:\/\//i.test(site.origin) || !/^\d{4}-\d{2}-\d{2}$/.test(site.updated)) throw new Error('Invalid site.json origin or updated date');
  validateProjects(projects);
  for (const lang of LANGS) {
    const file = path.join(root, FILES[lang]);
    const html = await readFile(file, 'utf8');
    await writeFile(file, updatePage(html, lang, site, projects, acquisitions), 'utf8');
    console.log(`  ✓ rendered ${FILES[lang]} (${projects.length} project profiles)`);
  }
  await generateDiscovery(root, site, projects, acquisitions);
  await renderAnalytics(root, site);
}
