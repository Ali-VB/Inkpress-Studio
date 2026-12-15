import { Language } from '../types/comic';

export interface StyleDefinition {
  id: string;
  name: string;
  category: string;
  subtitle: string;
  imageUrl?: string;
  accentHex: string;
  promptDirective: string;
}

export const COMIC_STYLES: StyleDefinition[] = [
  {
    id: 'american-comics',
    name: 'American Comics',
    category: 'Western',
    subtitle: 'Bold clean black ink outlines, flat cel colors & punchy shading',
    imageUrl: '/src/assets/images/style_american_comics_1797366980147.jpg',
    accentHex: '#1D4ED8',
    promptDirective:
      'Modern mainstream American comic book art style, bold clean black ink outlines, confident anatomy, vibrant flat cel colors with punchy comic shading, dynamic hero framing.',
  },
  {
    id: 'manga-ink',
    name: 'Manga',
    category: 'Japanese',
    subtitle: 'Black & white print aesthetics, G-pen linework & screentones',
    imageUrl: '/src/assets/images/style_manga_ink_1797365726284.jpg',
    accentHex: '#18181B',
    promptDirective:
      'Japanese serialized manga illustration in crisp monochrome black and white India ink, expressive G-pen line weights, halftone screentone shading, dramatic emotional framing.',
  },
  {
    id: 'manhwa-webtoon',
    name: 'Manhwa / Webtoon',
    category: 'Korean Digital',
    subtitle: 'Vibrant full color, sleek cel-shading & glowing atmospheric light',
    imageUrl: '/src/assets/images/style_manhwa_webtoon_1797366980744.jpg',
    accentHex: '#0EA5E9',
    promptDirective:
      'Modern Korean Manhwa and Webtoon digital comic style, sleek crisp linework, vibrant full-color cel shading with soft glowing rim light, stylish character proportions.',
  },
  {
    id: 'ligne-claire',
    name: 'European BD (Ligne Claire)',
    category: 'Franco-Belgian',
    subtitle: 'Uniform clean ink lines & meticulously detailed environments',
    imageUrl: '/src/assets/images/style_ligne_claire_1797365726892.jpg',
    accentHex: '#2563EB',
    promptDirective:
      'Classic Franco-Belgian Bande Dessinee Ligne Claire art style, clean uniform black ink lines of equal width, flat luminous colors, richly detailed architectural and world backgrounds.',
  },
  {
    id: 'cartoon',
    name: 'Cartoon',
    category: 'Animation',
    subtitle: 'Playful expressive features, bold outlines & bright saturated color',
    imageUrl: '/src/assets/images/style_cartoon_strip_1797366980494.jpg',
    accentHex: '#EA580C',
    promptDirective:
      'Bright playful modern cartoon comic strip art style, simplified expressive anatomy, bold rounded black ink outlines, exaggerated poses and vibrant cheerful colors.',
  },
  {
    id: 'realistic-comic',
    name: 'Realistic Graphic Novel',
    category: 'Cinematic',
    subtitle: 'Natural proportions, detailed textures & grounded cinematic light',
    imageUrl: '/src/assets/images/style_realistic_comic_1797366980917.jpg',
    accentHex: '#475569',
    promptDirective:
      'Realistic cinematic graphic novel comic illustration, natural human proportions, detailed fabric and environment textures, grounded dramatic rim lighting and filmic staging.',
  },
  {
    id: 'noir-comic',
    name: 'Noir',
    category: 'Crime & Mystery',
    subtitle: 'High-contrast chiaroscuro shadows, rain mood & amber highlights',
    imageUrl: '/src/assets/images/style_noir_comic_1797365726839.jpg',
    accentHex: '#B45309',
    promptDirective:
      'Moody high-contrast noir graphic novel art style, heavy chiaroscuro ink shadows, dramatic rain-slicked lighting, muted charcoal palette with selective warm amber highlights.',
  },
  {
    id: 'watercolor',
    name: 'Watercolor',
    category: 'Painterly',
    subtitle: 'Soft bleeding watercolor washes, ink contours & paper grain',
    imageUrl: '/src/assets/images/style_watercolor_comic_1797366980841.jpg',
    accentHex: '#0F766E',
    promptDirective:
      'Soft painterly watercolor comic book illustration, delicate fountain pen ink outlines, warm bleeding watercolor edges and textured cold-press paper ambiance.',
  },
  {
    id: 'digital-art',
    name: 'Digital Art',
    category: 'Contemporary',
    subtitle: 'Vivid polished painterly rendering for fantasy & sci-fi worlds',
    imageUrl: '/src/assets/images/style_digital_art_comic_1797366981234.jpg',
    accentHex: '#4F46E5',
    promptDirective:
      'Modern vivid digital painted comic book illustration, crisp character edges, polished painterly lighting, rich atmospheric depth and luminous fantasy/sci-fi color grading.',
  },
  {
    id: 'vintage-retro',
    name: 'Vintage / Retro',
    category: 'Classic Print',
    subtitle: 'Nostalgic newsprint palettes, Ben-Day halftone dots & aged ink',
    accentHex: '#D9381E',
    promptDirective:
      'Mid-century vintage retro comic book art style, bold classic ink contours, visible Ben-Day halftone dot shading, warm aged newsprint paper texture and nostalgic primary palette.',
  },
  {
    id: 'chibi',
    name: 'Chibi',
    category: 'Lighthearted',
    subtitle: 'Cute oversized-head proportions & lively comedic expressions',
    accentHex: '#EC4899',
    promptDirective:
      'Adorable Chibi anime comic art style, cute super-deformed proportions with oversized heads and small bodies, big sparkling expressive eyes, bright pastel and cel-shaded colors.',
  },
  {
    id: 'pixel-art',
    name: 'Pixel Art',
    category: 'Retro Game',
    subtitle: 'Crisp 16-bit retro video game sprite & tile comic aesthetic',
    accentHex: '#16A34A',
    promptDirective:
      'Crisp 16-bit retro video game pixel art comic panel illustration, sharp visible pixel grid, vibrant limited retro console color palette, charming RPG/arcade framing.',
  },
  {
    id: 'custom',
    name: 'Custom Art Style',
    category: 'Open Prompt',
    subtitle: 'Describe any visual style, artist tradition, or medium you want',
    accentHex: '#D9381E',
    promptDirective: '',
  },
];

// Genres & tones informed by Norman & Ozi's Comprehensive Guide on Comic Genres
export const TONE_SUGGESTIONS: string[] = [
  'Superhero Action',
  'Science Fiction',
  'Fantasy & Epic Quest',
  'Horror & Psychological Dread',
  'Slice of Life',
  'Comedy & Gag Strip',
  'Crime & Noir Mystery',
  'Historical Fiction',
  'Romance & Drama',
  'Political & Social Satire',
];

export const SUBJECT_STARTERS: Record<
  Language,
  Array<{ title: string; subject: string; style: string; tone: string }>
> = {
  en: [
    {
      title: 'The Clockwork Cartographer',
      subject:
        'An apprentice mapmaker in a floating brass observatory discovers a folded map that redraws the city whenever someone tells a secret.',
      style: 'ligne-claire',
      tone: 'Fantasy & Epic Quest',
    },
    {
      title: 'Midnight Ramen on Orbit 9',
      subject:
        'Two exhausted station mechanics argue over the last bowl of synthetic ramen while an uninvited alien stowaway quietly steals the chopsticks.',
      style: 'manhwa-webtoon',
      tone: 'Comedy & Gag Strip',
    },
    {
      title: 'The Watchtower Signal',
      subject:
        'On a stormy coastal cliff, a solitary lighthouse keeper intercepts a coded radio broadcast coming from beneath the ocean floor.',
      style: 'realistic-comic',
      tone: 'Horror & Psychological Dread',
    },
  ],
  fa: [
    {
      title: 'نقشه‌کش ساعت‌ساز (Persian)',
      subject:
        'شاگرد یک رصدخانه برنجی معلق، نقشه‌ای تاشده پیدا می‌کند که با هر راز گفته‌شده، خیابان‌های شهر را از نو طراحی می‌کند.',
      style: 'digital-art',
      tone: 'Fantasy & Epic Quest',
    },
    {
      title: 'کافه نیمه‌شب در ایستگاه ۹ (Persian)',
      subject:
        'دو تعمیرکار خسته در ایستگاه فضایی بر سر آخرین کاسه نودل بحث می‌کنند، در حالی که یک مسافر فضایی قاچاقی چوب‌های غذا را می‌دزدد.',
      style: 'manga-ink',
      tone: 'Comedy & Gag Strip',
    },
    {
      title: 'باران در ایستگاه قطار قدیم (Persian)',
      subject:
        'کارآگاه بازنشسته‌ای در شب بارانی نامه‌ای بی‌امضا در جیب پالتویش پیدا می‌کند که ساعت جنایت فردا را نشان می‌دهد.',
      style: 'noir-comic',
      tone: 'Crime & Noir Mystery',
    },
  ],
};

export const REVISION_QUICK_PROMPTS: Array<{ label: string; prompt: string }> = [
  {
    label: 'Darker & more dramatic',
    prompt:
      'Heighten the emotional tension, deepen the shadows in the scenes, and end the final page on a gripping cliffhanger.',
  },
  {
    label: 'Lighter & funnier',
    prompt:
      'Make the dialogue wittier and more playful with sharp comedic timing and expressive character reactions.',
  },
  {
    label: 'Punchier short bubbles',
    prompt:
      'Trim every speech bubble to under 10 words so the comic flows fast and cinematically.',
  },
  {
    label: 'Output in Persian (Farsi)',
    prompt:
      'Translate and culturally adapt the title, subtitle, synopsis, captions, and all dialogue bubbles into natural, expressive Persian (Farsi).',
  },
  {
    label: 'Output in English',
    prompt:
      'Translate and adapt the title, subtitle, synopsis, captions, and all dialogue bubbles into natural, punchy English.',
  },
];

export const UI_COPY = {
  brand: 'Inkpress Studio',
  navSetup: 'Setup',
  navScript: 'Story Script',
  navStudio: 'Comic Canvas',
  navPreview: 'PDF Export',
  exportPdfBtn: 'Export PDF',
  heroKicker: 'Graphic Novel & Comic Atelier · English & Persian Output',
  heroTitle: 'Write any story. Illustrate in any comic style. Export to PDF.',
  heroSubtitle:
    'Enter any premise and tone with zero limits. Choose from 12 classic and modern comic art styles or write your own, refine every beat by prompt, and export multi-page English or Persian PDFs.',
  subjectLabel: 'Story Subject or Premise',
  subjectPlaceholder:
    'Write whatever story idea, world, characters, or twist you want (in English or Persian)...',
  startersTitle: 'Inspiration Starters',
  languageLabel: 'Comic Output Language',
  langEn: 'English (LTR)',
  langFa: 'Persian / فارسی (RTL)',
  pagesLabel: 'Pages',
  panelsPerPageLabel: 'Panels / Page',
  toneLabel: 'Story Genre & Tone (Open Input)',
  tonePlaceholder:
    'Type any genre or tone (e.g., Psychological horror, Superhero satire, Cozy slice of life...)',
  styleLabel: 'Comic Art Style',
  customStyleLabel: 'Custom Visual Style Prompt',
  customStylePlaceholder:
    'Describe any art style, medium, or visual aesthetic (e.g., 1990s gritty ink indie comic, studio claymation, pastel Franco-Belgian...)...',
  notesLabel: 'Optional Character or Direction Notes',
  notesPlaceholder:
    'e.g., Protagonist wears a crimson trench coat; moody sunset lighting...',
  writeStoryBtn: 'Write Story Script',
  writingStory: 'Drafting story & panel breakdown...',
  reviseHeading: 'Reshape Story or Tone with a Prompt',
  revisePlaceholder:
    'e.g., "Switch to absurd dark comedy and add a talking crow" or "Translate dialogue to Persian"...',
  reviseBtn: 'Apply Revision',
  revising: 'Rewriting script...',
  generateComicBtn: 'Generate Comic Pages',
  charactersTitle: 'Character Visual Sheet',
  characterName: 'Name',
  characterLook: 'Visual description (used for panel consistency)',
  panelScene: 'Scene Direction (English for image model)',
  panelCaption: 'Narrative Caption',
  panelBubbles: 'Speech & Thought Bubbles',
  addBubble: 'Add Bubble',
  bubbleSpeech: 'Speech',
  bubbleThought: 'Thought',
  bubbleShout: 'Shout',
  studioTitle: 'Comic Page Studio',
  generateAllImages: 'Illustrate Missing Panels',
  regenerateAllImages: 'Re-illustrate All',
  generateCoverArt: 'Generate Cover Art',
  regeneratingCover: 'Painting Cover...',
  regeneratePanel: 'Re-illustrate',
  panelDrawing: 'Drawing panel...',
  editOverlayHint:
    'Click any speech bubble or caption directly on the comic page to edit text, bubble style, or corner anchor.',
  previewTitle: 'Print Preview & PDF Export',
  previewSubtitle:
    'Inspect your cover and comic pages at print scale, then download a multi-page PDF document.',
  downloadPdf: 'Download Comic PDF',
  exportingPdf: 'Rendering high-DPI pages...',
  includeCoverLabel: 'Include illustrated cover page in PDF',
  pageWord: 'Page',
  panelWord: 'Panel',
  noStoryTitle: 'No story drafted yet',
  noStoryBody:
    'Start in Setup by entering any subject and tone, picking your comic art style, and writing your script.',
  goToSetup: 'Go to Setup',
  selectedBubbleEditor: 'Edit Selected Bubble',
  speakerLabel: 'Speaker',
  textLabel: 'Dialogue Text',
  typeLabel: 'Bubble Style',
  positionLabel: 'Corner Anchor',
  deleteBubble: 'Remove Bubble',
  closePanel: 'Done',
  captionEditor: 'Edit Caption',
  captionPlaceholder: 'Optional narrator caption...',
} as const;
