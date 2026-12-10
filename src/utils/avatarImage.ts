/**
 * Deterministic name-based small round SVG portrait & company emblem generator.
 * Produces crisp, zero-latency data-URI <img> sources seeded by name and optional gender/type.
 */

function hashName(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

const BACKGROUNDS = [
  '#E0EAFF', // soft indigo
  '#DCFCE7', // soft mint
  '#FEF3C7', // soft amber
  '#FCE7F3', // soft rose
  '#E0F2FE', // soft sky
  '#EDE9FE', // soft violet
  '#FFEDD5', // soft peach
  '#CCFBF1', // soft teal
];

const SKIN_TONES = [
  { skin: '#F2C6A0', shadow: '#E0AC82' },
  { skin: '#E5B28A', shadow: '#CF966B' },
  { skin: '#D49A6A', shadow: '#BC8051' },
  { skin: '#C18254', shadow: '#A8693C' },
  { skin: '#9E6642', shadow: '#854F2D' },
];

const HAIR_COLORS = ['#1F242D', '#2D2420', '#3B2B23', '#18181B', '#4A3228'];

const SHIRT_COLORS = ['#2D60D3', '#0F8A58', '#4338CA', '#0284C7', '#7C3AED', '#334155', '#B45309', '#BE185D'];

const FEMALE_NAMES_HINT = new Set([
  'ananya', 'meera', 'priya', 'ishita', 'neha', 'devika', 'tanya',
  'shruti', 'pallavi', 'nandini', 'kavita', 'rhea', 'aarohi', 'aditi',
  'diya', 'pooja', 'sneha', 'riya', 'divya', 'kavya',
]);

function inferGender(name: string, explicit?: 'Male' | 'Female' | 'Other'): 'Male' | 'Female' {
  if (explicit === 'Female') return 'Female';
  if (explicit === 'Male') return 'Male';
  const first = name.trim().toLowerCase().replace(/^dr\.\s+/, '').split(/\s+/)[0] ?? '';
  if (FEMALE_NAMES_HINT.has(first)) return 'Female';
  if (first.endsWith('a') || first.endsWith('i') || first.endsWith('ee')) {
    if (!['aditya', 'surya', 'krishna'].includes(first)) return 'Female';
  }
  return 'Male';
}

const avatarCache = new Map<string, string>();

export function getPersonAvatarUrl(name: string, gender?: 'Male' | 'Female' | 'Other'): string {
  const key = `${name}|${gender ?? ''}`;
  const cached = avatarCache.get(key);
  if (cached) return cached;

  const h = hashName(name || 'User');
  const resolvedGender = inferGender(name, gender);
  const bg = BACKGROUNDS[h % BACKGROUNDS.length];
  const tone = SKIN_TONES[(h >> 3) % SKIN_TONES.length];
  const hair = HAIR_COLORS[(h >> 6) % HAIR_COLORS.length];
  const shirt = SHIRT_COLORS[(h >> 9) % SHIRT_COLORS.length];
  const styleIdx = (h >> 12) % 3;
  const hasGlasses = (h >> 15) % 5 === 0;
  const hasBeard = resolvedGender === 'Male' && (h >> 17) % 3 === 0;

  let hairBack = '';
  let hairFront = '';

  if (resolvedGender === 'Female') {
    if (styleIdx === 0) {
      // Shoulder-length bob
      hairBack = `<path d="M19 42 C18 22, 27 14, 40 14 C53 14, 62 22, 61 42 L63 58 C56 61, 24 61, 17 58 Z" fill="${hair}"/>`;
      hairFront = `<path d="M23 33 C25 20, 35 16, 44 17 C52 18, 57 24, 58 33 C52 26, 44 23, 35 25 C29 26, 25 29, 23 33 Z" fill="${hair}"/>`;
    } else if (styleIdx === 1) {
      // Top bun / updo + parted bangs
      hairBack = `<circle cx="40" cy="13" r="9" fill="${hair}"/><path d="M21 36 C21 20, 30 15, 40 15 C50 15, 59 20, 59 36 Z" fill="${hair}"/>`;
      hairFront = `<path d="M22 33 C24 21, 34 17, 40 20 C46 17, 56 21, 58 33 C52 26, 45 25, 40 27 C35 25, 28 26, 22 33 Z" fill="${hair}"/>`;
    } else {
      // Long wavy hair
      hairBack = `<path d="M18 40 C17 20, 27 13, 40 13 C53 13, 63 20, 62 40 L65 65 C55 68, 25 68, 15 65 Z" fill="${hair}"/>`;
      hairFront = `<path d="M22 35 C23 20, 33 15, 43 16 C52 17, 58 23, 58 35 C51 27, 41 24, 22 35 Z" fill="${hair}"/>`;
    }
  } else {
    if (styleIdx === 0) {
      // Modern side-part short crop
      hairBack = `<path d="M22 36 C22 20, 29 14, 40 14 C51 14, 58 20, 58 36 Z" fill="${hair}"/>`;
      hairFront = `<path d="M23 33 C24 21, 33 16, 43 16 C51 16, 57 21, 57 31 C51 25, 42 23, 33 25 C28 26, 25 29, 23 33 Z" fill="${hair}"/>`;
    } else if (styleIdx === 1) {
      // Textured curly top
      hairBack = `<path d="M21 35 C20 20, 28 13, 40 13 C52 13, 60 20, 59 35 Z" fill="${hair}"/>`;
      hairFront = `<circle cx="30" cy="21" r="6" fill="${hair}"/><circle cx="38" cy="18" r="6.5" fill="${hair}"/><circle cx="47" cy="20" r="6" fill="${hair}"/><circle cx="53" cy="25" r="4.5" fill="${hair}"/><circle cx="25" cy="25" r="4.5" fill="${hair}"/>`;
    } else {
      // Neat swept-back executive cut
      hairBack = `<path d="M22 34 C22 19, 30 14, 40 14 C50 14, 58 19, 58 34 Z" fill="${hair}"/>`;
      hairFront = `<path d="M23 31 C24 20, 32 15, 40 15 C49 15, 56 20, 57 31 C53 23, 46 21, 40 21 C34 21, 27 23, 23 31 Z" fill="${hair}"/>`;
    }
  }

  const beardSvg = hasBeard
    ? `<path d="M25 40 C26 52, 33 56, 40 56 C47 56, 54 52, 55 40 C52 46, 47 49, 40 49 C33 49, 28 46, 25 40 Z" fill="${hair}" opacity="0.88"/>`
    : '';

  const glassesSvg = hasGlasses
    ? `<g stroke="#202224" stroke-width="1.6" fill="none">
         <rect x="27" y="34" width="10" height="7" rx="2.5"/>
         <rect x="43" y="34" width="10" height="7" rx="2.5"/>
         <line x1="37" y1="37.5" x2="43" y2="37.5"/>
       </g>`
    : '';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
    <rect width="80" height="80" rx="40" fill="${bg}"/>
    ${hairBack}
    <path d="M16 80 C18 63, 27 57, 40 57 C53 57, 62 63, 64 80 Z" fill="${shirt}"/>
    <path d="M34 52 L46 52 L46 61 C43 64, 37 64, 34 61 Z" fill="${tone.shadow}"/>
    <circle cx="24" cy="39" r="3.6" fill="${tone.shadow}"/>
    <circle cx="56" cy="39" r="3.6" fill="${tone.shadow}"/>
    <path d="M24 35 C24 24, 31 19, 40 19 C49 19, 56 24, 56 35 L56 40 C56 49, 49 55, 40 55 C31 55, 24 49, 24 40 Z" fill="${tone.skin}"/>
    ${beardSvg}
    <circle cx="33.5" cy="37.5" r="2" fill="#202224"/>
    <circle cx="46.5" cy="37.5" r="2" fill="#202224"/>
    <path d="M35.5 45.5 Q40 48.5 44.5 45.5" fill="none" stroke="#7C4A33" stroke-width="1.7" stroke-linecap="round"/>
    ${glassesSvg}
    ${hairFront}
  </svg>`;

  const uri = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  avatarCache.set(key, uri);
  return uri;
}

const COMPANY_PALETTES = [
  { bg: '#EEF0FF', fg: '#1157CB', accent: '#4379EE' },
  { bg: '#EBF9F3', fg: '#005232', accent: '#16A36A' },
  { bg: '#FFF7EB', fg: '#643F00', accent: '#E9A23B' },
  { bg: '#EBF1FF', fg: '#004788', accent: '#3C77C5' },
  { bg: '#F3E8FF', fg: '#5B21B6', accent: '#7C3AED' },
];

export function getCompanyIconUrl(companyName: string): string {
  const key = `comp|${companyName}`;
  const cached = avatarCache.get(key);
  if (cached) return cached;

  const h = hashName(companyName || 'Company');
  const pal = COMPANY_PALETTES[h % COMPANY_PALETTES.length];
  const letters = companyName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
    <rect width="80" height="80" rx="40" fill="${pal.bg}"/>
    <circle cx="40" cy="40" r="34" fill="none" stroke="${pal.accent}" stroke-opacity="0.25" stroke-width="2"/>
    <text x="40" y="47" text-anchor="middle" font-family="Nunito Sans, Arial, sans-serif" font-size="26" font-weight="700" fill="${pal.fg}">${letters || 'CO'}</text>
  </svg>`;

  const uri = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  avatarCache.set(key, uri);
  return uri;
}
