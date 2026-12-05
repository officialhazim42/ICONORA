import fs from 'fs';
import path from 'path';

const OUT_DIR = path.resolve('public/collections');
const SVG_DIR = path.join(OUT_DIR, 'svg');
fs.mkdirSync(SVG_DIR, { recursive: true });

const CATEGORIES = [
  'Arrows',
  'Navigation',
  'Communication',
  'Users',
  'Business',
  'Finance',
  'Payments',
  'Development',
  'Files',
  'Folders',
  'Media',
  'Security',
  'Technology',
  'Education',
  'Travel',
  'Weather',
  'Shopping',
  'Social',
  'Devices',
  'Interface',
  'Gaming',
  'Brands',
  'Flags',
  'Crypto',
  'Emoji',
  'General',
];

const STYLES = ['Outline', 'Filled', 'Duotone', 'Solid', 'Rounded', 'Sharp', 'Brand', 'Colored'];

const RENDER_MODE_TO_CODE = {
  stroke: 0,
  fill: 1,
  duotone: 2,
  colored: 3,
};

const CATEGORY_RULES = [
  ['Payments', [/^visa/, /^mastercard/, /^paypal/, /^stripe/, /^apple-pay/, /^google-pay/, /^amex/, /^american-express/, /^amazon-pay/, /^klarna/, /^alipay/, /^wechat-pay/, /^venmo/, /^cashapp/, /^payment/]],
  ['Arrows', [/arrow/, /chevron/, /caret/, /corner-/, /move-/, /undo/, /redo/, /refresh/, /rotate-/, /repeat/, /shuffle/, /merge/, /split/, /trending-/, /forward/, /reply/, /rewind/, /expand/, /shrink/, /maximize/, /minimize/]],
  ['Navigation', [/compass/, /map/, /navigation/, /locate/, /milestone/, /route/, /signpost/, /waypoints/, /anchor/, /crosshair/, /radar/, /^home/, /^house/, /menu/, /sidebar/, /external-link/, /globe/, /earth/, /^pin/]],
  ['Communication', [/mail/, /inbox/, /send/, /message/, /chat/, /phone/, /call/, /voicemail/, /megaphone/, /bell/, /podcast/, /radio/, /rss/, /speech/, /quote/, /at-sign/, /contact/]],
  ['Users', [/user/, /person/, /people/, /group/, /baby/, /accessibility/, /handshake/, /smile/, /frown/, /meh/, /laugh/, /angry/, /brain/, /eye/, /ear/, /face/]],
  ['Finance', [/dollar/, /euro/, /pound/, /yen/, /rupee/, /ruble/, /franc/, /banknote/, /coins/, /credit-card/, /wallet/, /piggy-bank/, /vault/, /receipt/, /calculator/, /percent/, /chart/, /currency/, /money/]],
  ['Business', [/briefcase/, /building/, /factory/, /landmark/, /award/, /badge/, /crown/, /medal/, /trophy/, /target/, /presentation/, /calendar/, /clock/, /alarm/, /timer/, /hourglass/, /watch/, /kanban/, /workflow/, /scale/]],
  ['Development', [/code/, /terminal/, /command/, /braces/, /brackets/, /bug/, /git/, /webhook/, /api/, /regex/, /binary/, /blocks/, /component/, /puzzle/, /wrench/, /hammer/, /flask/, /atom/, /infinity/, /sigma/, /function/]],
  ['Folders', [/folder/, /directory/]],
  ['Files', [/file/, /document/, /book/, /bookmark/, /notebook/, /scroll/, /newspaper/, /sheet/, /table/, /list/, /archive/, /paperclip/, /printer/, /scan/, /copy/, /clipboard/, /save/, /trash/, /eraser/, /pen/, /pencil/, /text/, /align-/, /heading/]],
  ['Media', [/play/, /pause/, /stop/, /skip-/, /volume/, /mic/, /speaker/, /headphones/, /headset/, /music/, /audio/, /disc/, /album/, /film/, /clapperboard/, /video/, /camera/, /image/, /aperture/, /crop/, /palette/, /paintbrush/, /tv/, /cast/, /subtitles/]],
  ['Security', [/lock/, /unlock/, /key/, /shield/, /fingerprint/, /siren/, /alert/, /warning/, /ban/, /bomb/, /cctv/, /incognito/, /cookie/, /vault/]],
  ['Technology', [/cpu/, /chip/, /circuit/, /database/, /server/, /hard-drive/, /usb/, /bluetooth/, /wifi/, /signal/, /nfc/, /qr-code/, /barcode/, /bot/, /rocket/, /satellite/, /orbit/, /zap/, /power/, /battery/, /plug/, /router/, /cloud/, /settings/, /cog/]],
  ['Education', [/graduation/, /school/, /backpack/, /library/, /microscope/, /telescope/, /dna/, /ruler/, /lightbulb/, /lamp/, /certificate/]],
  ['Travel', [/plane/, /car/, /bus/, /train/, /tram/, /ship/, /sailboat/, /bike/, /truck/, /luggage/, /tent/, /mountain/, /tree/, /palm/, /ticket/, /passport/, /hotel/, /bed/, /coffee/, /pizza/, /fuel/, /parking/]],
  ['Weather', [/sun/, /moon/, /cloud/, /rain/, /snow/, /wind/, /tornado/, /hurricane/, /umbrella/, /thermometer/, /droplet/, /sunrise/, /sunset/, /rainbow/, /fog/, /storm/]],
  ['Shopping', [/shopping/, /cart/, /bag/, /basket/, /store/, /tag/, /gift/, /package/, /box/, /shirt/, /glasses/, /gem/]],
  ['Social', [/heart/, /thumbs-/, /share/, /star/, /party-popper/, /like/, /comment/]],
  ['Devices', [/laptop/, /monitor/, /smartphone/, /tablet/, /keyboard/, /mouse/, /gamepad/, /joystick/, /scanner/, /webcam/, /sd-card/, /sim-card/]],
  ['Interface', [/check/, /close/, /plus/, /minus/, /search/, /filter/, /sliders/, /ellipsis/, /grid/, /layout/, /columns/, /rows/, /panel/, /tab/, /toggle/, /info/, /help/, /circle/, /square/, /triangle/, /loader/, /drag/, /cursor/, /zoom/, /sort/]],
];

const SYNONYMS = {
  arrow: 'direction pointer move',
  chevron: 'caret accordion dropdown',
  user: 'account profile member avatar',
  mail: 'email envelope message inbox',
  search: 'find magnifier lookup query',
  settings: 'cog gear preferences config',
  lock: 'security password auth private',
  shield: 'protect guard verified defense',
  code: 'developer programming script',
  terminal: 'console cli shell bash',
  file: 'document page paper',
  folder: 'directory archive',
  cart: 'ecommerce shop checkout',
  heart: 'like love favorite',
  bell: 'notification alert reminder',
  calendar: 'date schedule event',
  clock: 'time schedule watch',
  chart: 'analytics graph metrics data',
  database: 'storage sql server',
  cloud: 'sync hosting weather',
  sun: 'light day theme bright',
  moon: 'dark night theme',
  trash: 'delete remove bin',
  home: 'house dashboard main',
  check: 'done success confirm valid',
  visa: 'payment credit card checkout',
  mastercard: 'payment credit card checkout',
  paypal: 'payment wallet checkout',
  stripe: 'payment billing checkout',
  bitcoin: 'crypto blockchain btc',
  ethereum: 'crypto blockchain eth',
};

function sanitizeSvgBody(body) {
  let clean = body
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript\s*:/gi, '')
    .replace(/data\s*:\s*text\/html/gi, '');
  return clean.trim();
}

function classifyCategory(name, collectionId, defaultCat) {
  if (collectionId === 'circle-flags') return 'Flags';
  if (collectionId === 'cryptocurrency-color') return 'Crypto';
  if (collectionId === 'fluent-emoji-flat') return 'Emoji';
  if (collectionId === 'wi') return 'Weather';
  if (collectionId === 'game-icons') return 'Gaming';

  for (const [cat, rules] of CATEGORY_RULES) {
    if (rules.some((rx) => rx.test(name))) return cat;
  }
  if (defaultCat) return defaultCat;
  return 'General';
}

function getKeywords(name, aliases = []) {
  const tokens = new Set(name.split(/[-_]+/).filter(Boolean));
  aliases.forEach((a) => a.split(/[-_]+/).forEach((t) => tokens.add(t)));
  const kw = new Set();
  for (const tok of tokens) {
    if (SYNONYMS[tok]) {
      for (const s of SYNONYMS[tok].split(' ')) {
        if (!tokens.has(s)) kw.add(s);
      }
    }
  }
  if (aliases.length) {
    for (const a of aliases.slice(0, 3)) kw.add(a);
  }
  return Array.from(kw).slice(0, 6).join(' ');
}

function detectRenderMode(body, fallbackMode) {
  const hasStrokeCurrent = /stroke=["']currentColor["']/.test(body);
  const hasFillCurrent = /fill=["']currentColor["']/.test(body);
  const hasFillNone = /fill=["']none["']/.test(body);
  const hasHexColor = /(?:fill|stroke)=["']#[0-9a-fA-F]{3,8}["']/.test(body);

  if (fallbackMode === 'colored' || (hasHexColor && !hasStrokeCurrent && !hasFillCurrent)) {
    return 'colored';
  }
  if (hasStrokeCurrent && (hasFillNone || !hasFillCurrent)) {
    return 'stroke';
  }
  return fallbackMode || 'fill';
}

function loadLucideCollection() {
  const dyn = fs.readFileSync('node_modules/lucide-react/dist/esm/dynamicIconImports.js', 'utf8');
  const re = /"([^"]+)":\s*\(\)\s*=>\s*import\(['"]\.\/icons\/([^'"]+)\.js['"]\)/g;
  const aliasesByFile = new Map();
  let m;
  while ((m = re.exec(dyn)) !== null) {
    const [, name, file] = m;
    if (!aliasesByFile.has(file)) aliasesByFile.set(file, []);
    if (name !== file) aliasesByFile.get(file).push(name);
  }

  const iconsDir = 'node_modules/lucide-react/dist/esm/icons';
  const files = fs.readdirSync(iconsDir).filter((f) => f.endsWith('.js')).sort();
  const entries = [];

  for (const f of files) {
    const name = f.replace(/\.js$/, '');
    const code = fs.readFileSync(path.join(iconsDir, f), 'utf8');
    const match = code.match(/const __iconNode = (\[[\s\S]*?\]);/);
    if (!match) continue;
    let rawNodes;
    try {
      rawNodes = Function('return ' + match[1])();
    } catch {
      continue;
    }
    const body = rawNodes
      .map(([tag, attrs]) => {
        const attrStr = Object.entries(attrs)
          .filter(([k]) => k !== 'key')
          .map(([k, v]) => `${k}="${String(v).replace(/"/g, '&quot;')}"`)
          .join(' ');
        return `<${tag} ${attrStr}/>`;
      })
      .join('');

    entries.push({
      name,
      width: 24,
      height: 24,
      body: `<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">${body}</g>`,
      aliases: aliasesByFile.get(name) || [],
      style: 'Outline',
      renderMode: 'stroke',
      category: classifyCategory(name, 'lucide', 'General'),
    });
  }

  return {
    id: 'lucide',
    name: 'Lucide',
    description: 'Clean, consistent open-source stroke icons forked from Feather Icons.',
    author: 'Lucide Contributors',
    licenseSpdx: 'ISC',
    licenseTitle: 'ISC License',
    licenseUrl: 'https://lucide.dev/license',
    sourceUrl: 'https://lucide.dev/',
    defaultRenderMode: 'stroke',
    entries,
  };
}

const ICONIFY_SOURCES = [
  {
    id: 'tabler',
    pkgs: ['tabler'],
    name: 'Tabler Icons',
    description: 'Pixel-perfect 24×24 outline and filled UI icons crafted for web apps.',
    defaultRenderMode: 'stroke',
    styleResolver: (name) => (name.endsWith('-filled') ? 'Filled' : 'Outline'),
    renderModeResolver: (name, body) => (name.endsWith('-filled') ? 'fill' : detectRenderMode(body, 'stroke')),
    defaultCategory: 'Interface',
  },
  {
    id: 'heroicons',
    pkgs: ['heroicons'],
    name: 'Heroicons',
    description: 'Hand-crafted SVG icons by the makers of Tailwind CSS.',
    defaultRenderMode: 'stroke',
    styleResolver: (name) => (name.includes('solid') ? 'Solid' : 'Outline'),
    renderModeResolver: (name, body) => (name.includes('solid') ? 'fill' : detectRenderMode(body, 'stroke')),
    defaultCategory: 'Interface',
  },
  {
    id: 'ph',
    pkgs: ['ph'],
    name: 'Phosphor Icons',
    description: 'Flexible multi-weight icon family supporting thin, light, regular, bold, fill, and duotone.',
    defaultRenderMode: 'stroke',
    styleResolver: (name) => {
      if (name.endsWith('-duotone')) return 'Duotone';
      if (name.endsWith('-fill')) return 'Filled';
      return 'Outline';
    },
    renderModeResolver: (name) => {
      if (name.endsWith('-duotone')) return 'duotone';
      return 'fill';
    },
    defaultCategory: 'Interface',
  },
  {
    id: 'material-symbols',
    pkgs: ['material-symbols'],
    name: 'Material Symbols',
    description: 'Google Material Design variable vector icons in rounded, sharp, and outline styles.',
    defaultRenderMode: 'fill',
    styleResolver: (name) => {
      if (name.includes('-sharp')) return 'Sharp';
      if (name.includes('-rounded')) return 'Rounded';
      if (name.includes('-outline')) return 'Outline';
      return 'Filled';
    },
    renderModeResolver: () => 'fill',
    defaultCategory: 'Interface',
  },
  {
    id: 'mdi',
    pkgs: ['mdi'],
    name: 'Material Design Icons',
    description: 'Community-maintained Material icon collection covering UI, devices, and workflows.',
    defaultRenderMode: 'fill',
    styleResolver: (name) => (name.endsWith('-outline') ? 'Outline' : 'Filled'),
    renderModeResolver: () => 'fill',
    defaultCategory: 'Interface',
  },
  {
    id: 'bi',
    pkgs: ['bi'],
    name: 'Bootstrap Icons',
    description: 'Official open-source SVG icon library built for Bootstrap and modern web apps.',
    defaultRenderMode: 'fill',
    styleResolver: (name) => (name.endsWith('-fill') ? 'Filled' : 'Outline'),
    renderModeResolver: () => 'fill',
    defaultCategory: 'Interface',
  },
  {
    id: 'ri',
    pkgs: ['ri'],
    name: 'Remix Icon',
    description: 'Neutral-style system symbols meticulously crafted in line and fill variants.',
    defaultRenderMode: 'fill',
    styleResolver: (name) => (name.endsWith('-line') ? 'Outline' : 'Filled'),
    renderModeResolver: () => 'fill',
    defaultCategory: 'Interface',
  },
  {
    id: 'iconoir',
    pkgs: ['iconoir'],
    name: 'Iconoir',
    description: 'High-precision minimalist SVG stroke icons on a clean 24×24 grid.',
    defaultRenderMode: 'stroke',
    styleResolver: (name) => (name.endsWith('-solid') ? 'Solid' : 'Outline'),
    renderModeResolver: (name, body) => (name.endsWith('-solid') ? 'fill' : detectRenderMode(body, 'stroke')),
    defaultCategory: 'Interface',
  },
  {
    id: 'radix-icons',
    pkgs: ['radix-icons'],
    name: 'Radix Icons',
    description: 'Crisp 15×15 UI primitives designed by WorkOS for dense application interfaces.',
    defaultRenderMode: 'fill',
    styleResolver: () => 'Solid',
    renderModeResolver: () => 'fill',
    defaultCategory: 'Interface',
  },
  {
    id: 'feather',
    pkgs: ['feather'],
    name: 'Feather Icons',
    description: 'Simply beautiful open-source 24×24 stroke icons focused on clarity.',
    defaultRenderMode: 'stroke',
    styleResolver: () => 'Outline',
    renderModeResolver: () => 'stroke',
    defaultCategory: 'General',
  },
  {
    id: 'hugeicons',
    pkgs: ['hugeicons'],
    name: 'Hugeicons',
    description: 'Modern rounded stroke icon collection built for web dashboards and mobile products.',
    defaultRenderMode: 'stroke',
    styleResolver: () => 'Outline',
    renderModeResolver: (_, body) => detectRenderMode(body, 'stroke'),
    defaultCategory: 'Interface',
  },
  {
    id: 'fontawesome',
    pkgs: ['fa6-solid', 'fa6-regular', 'fa6-brands'],
    name: 'Font Awesome 6 Free',
    description: 'Classic web icon set spanning Solid, Regular, and Brand symbols.',
    defaultRenderMode: 'fill',
    styleResolver: (_, pkg) => {
      if (pkg === 'fa6-regular') return 'Outline';
      if (pkg === 'fa6-brands') return 'Brand';
      return 'Solid';
    },
    renderModeResolver: () => 'fill',
    defaultCategory: 'General',
    prefixByPkg: {
      'fa6-solid': 'solid/',
      'fa6-regular': 'regular/',
      'fa6-brands': 'brands/',
    },
  },
  {
    id: 'simple-icons',
    pkgs: ['simple-icons'],
    name: 'Simple Icons',
    description: 'Monochrome SVG icons for popular technology brands, services, and payment networks.',
    defaultRenderMode: 'fill',
    styleResolver: () => 'Brand',
    renderModeResolver: () => 'fill',
    defaultCategory: 'Brands',
  },
  {
    id: 'devicon',
    pkgs: ['devicon'],
    name: 'Devicon',
    description: 'Programming language, framework, cloud, and developer tooling logos.',
    defaultRenderMode: 'colored',
    styleResolver: (_, __, body) => (/fill=["']#/.test(body) ? 'Colored' : 'Brand'),
    renderModeResolver: (_, body) => (/fill=["']#/.test(body) ? 'colored' : 'fill'),
    defaultCategory: 'Development',
  },
  {
    id: 'game-icons',
    pkgs: ['game-icons'],
    name: 'Game Icons',
    description: 'Detailed tabletop, RPG, fantasy, strategy, and video game vector symbols.',
    defaultRenderMode: 'fill',
    styleResolver: () => 'Solid',
    renderModeResolver: () => 'fill',
    defaultCategory: 'Gaming',
  },
  {
    id: 'wi',
    pkgs: ['wi'],
    name: 'Weather Icons',
    description: 'Meteorological, astronomical, wind, temperature, and climate condition icons.',
    defaultRenderMode: 'fill',
    styleResolver: () => 'Solid',
    renderModeResolver: () => 'fill',
    defaultCategory: 'Weather',
  },
  {
    id: 'circle-flags',
    pkgs: ['circle-flags'],
    name: 'Circle Flags',
    description: 'Clean circular country, territory, and language flag SVG vectors.',
    defaultRenderMode: 'colored',
    styleResolver: () => 'Colored',
    renderModeResolver: () => 'colored',
    defaultCategory: 'Flags',
  },
  {
    id: 'cryptocurrency-color',
    pkgs: ['cryptocurrency-color'],
    name: 'Cryptocurrency Icons',
    description: 'Full-color cryptocurrency token, coin, and blockchain network badges.',
    defaultRenderMode: 'colored',
    styleResolver: () => 'Colored',
    renderModeResolver: () => 'colored',
    defaultCategory: 'Crypto',
  },
  {
    id: 'logos',
    pkgs: ['logos'],
    name: 'SVG Brand & Payment Logos',
    description: 'Authentic colored brand marks, developer tools, cloud vendors, and payment logos.',
    defaultRenderMode: 'colored',
    styleResolver: () => 'Brand',
    renderModeResolver: (_, body) => (/fill=["']#/.test(body) ? 'colored' : 'fill'),
    defaultCategory: 'Brands',
  },
  {
    id: 'fluent-emoji-flat',
    pkgs: ['fluent-emoji-flat'],
    name: 'Fluent Emoji Flat',
    description: 'Modern flat-vector emoji and expressive symbol illustrations by Microsoft.',
    defaultRenderMode: 'colored',
    styleResolver: () => 'Colored',
    renderModeResolver: () => 'colored',
    defaultCategory: 'Emoji',
  },
];

const catIndex = new Map(CATEGORIES.map((c, i) => [c, i]));
const styleIndex = new Map(STYLES.map((s, i) => [s, i]));

const collectionsRegistry = [];
const searchItems = [];
let totalUnique = 0;

function addCollectionRecord(colMeta, entries) {
  const colIdx = collectionsRegistry.length;
  const svgMap = {};
  const usedStyles = new Set();
  const usedCats = new Set();

  for (const entry of entries) {
    const cleanBody = sanitizeSvgBody(entry.body);
    if (!cleanBody) continue;

    svgMap[entry.name] =
      entry.width === 24 && entry.height === 24
        ? [cleanBody]
        : [cleanBody, entry.width, entry.height];

    usedStyles.add(entry.style);
    usedCats.add(entry.category);

    const cIdx = catIndex.get(entry.category) ?? catIndex.get('General');
    const sIdx = styleIndex.get(entry.style) ?? 0;
    const modeCode = RENDER_MODE_TO_CODE[entry.renderMode] ?? 1;
    const kw = getKeywords(entry.name, entry.aliases);

    searchItems.push([colIdx, entry.name, cIdx, sIdx, modeCode, kw]);
    totalUnique++;
  }

  fs.writeFileSync(path.join(SVG_DIR, `${colMeta.id}.json`), JSON.stringify(svgMap));

  const sampleNames = entries.slice(0, 6).map((e) => ({
    name: e.name,
    width: e.width,
    height: e.height,
    body: sanitizeSvgBody(e.body),
    renderMode: e.renderMode,
    style: e.style,
  }));

  collectionsRegistry.push({
    id: colMeta.id,
    name: colMeta.name,
    description: colMeta.description,
    author: colMeta.author,
    licenseSpdx: colMeta.licenseSpdx,
    licenseTitle: colMeta.licenseTitle,
    licenseUrl: colMeta.licenseUrl,
    sourceUrl: colMeta.sourceUrl,
    defaultRenderMode: colMeta.defaultRenderMode,
    count: Object.keys(svgMap).length,
    styles: Array.from(usedStyles),
    categories: Array.from(usedCats),
    samples: sampleNames,
  });
}

// 1. Ingest Lucide
const lucide = loadLucideCollection();
addCollectionRecord(lucide, lucide.entries);

// 2. Ingest all @iconify-json sources
for (const src of ICONIFY_SOURCES) {
  const primaryPkg = src.pkgs[0];
  const info = JSON.parse(fs.readFileSync(`node_modules/@iconify-json/${primaryPkg}/info.json`, 'utf8'));
  const entries = [];
  const seenNames = new Set();

  for (const pkg of src.pkgs) {
    const data = JSON.parse(fs.readFileSync(`node_modules/@iconify-json/${pkg}/icons.json`, 'utf8'));
    const defaultW = data.width || info.width || 24;
    const defaultH = data.height || info.height || 24;
    const aliasesByTarget = new Map();

    if (data.aliases) {
      for (const [aliasName, aliasObj] of Object.entries(data.aliases)) {
        if (aliasObj && aliasObj.parent) {
          if (!aliasesByTarget.has(aliasObj.parent)) aliasesByTarget.set(aliasObj.parent, []);
          aliasesByTarget.get(aliasObj.parent).push(aliasName);
        }
      }
    }

    const prefix = src.prefixByPkg ? src.prefixByPkg[pkg] || '' : '';

    for (const [rawName, iconObj] of Object.entries(data.icons)) {
      if (pkg === 'circle-flags' && (rawName === 'il' || rawName.startsWith('il-'))) continue;
      const iconName = prefix ? `${prefix}${rawName}` : rawName;
      if (seenNames.has(iconName)) continue;
      seenNames.add(iconName);

      const width = iconObj.width || defaultW;
      const height = iconObj.height || defaultH;
      const style = src.styleResolver(rawName, pkg, iconObj.body);
      const renderMode = src.renderModeResolver(rawName, iconObj.body);
      const category = classifyCategory(rawName, src.id, src.defaultCategory);

      entries.push({
        name: iconName,
        width,
        height,
        body: iconObj.body,
        aliases: aliasesByTarget.get(rawName) || [],
        style,
        renderMode,
        category,
      });
    }
  }

  addCollectionRecord(
    {
      id: src.id,
      name: src.name,
      description: src.description,
      author: info.author?.name || src.name,
      licenseSpdx: info.license?.spdx || 'Open Source',
      licenseTitle: info.license?.title || info.license?.spdx || 'Open Source',
      licenseUrl: info.license?.url || info.author?.url || '',
      sourceUrl: info.author?.url || '',
      defaultRenderMode: src.defaultRenderMode,
    },
    entries
  );
}

fs.writeFileSync(
  path.join(OUT_DIR, 'registry.json'),
  JSON.stringify({
    totalIcons: totalUnique,
    categories: CATEGORIES,
    styles: STYLES,
    collections: collectionsRegistry,
  })
);

fs.writeFileSync(
  path.join(OUT_DIR, 'search-index.json'),
  JSON.stringify({
    collections: collectionsRegistry.map((c) => c.id),
    categories: CATEGORIES,
    styles: STYLES,
    items: searchItems,
  })
);

console.log('Collections compiled:', collectionsRegistry.length);
console.log('Total unique icons:', totalUnique);
console.log(
  'search-index.json KB:',
  Math.round(fs.statSync(path.join(OUT_DIR, 'search-index.json')).size / 1024)
);
console.log(
  'registry.json KB:',
  Math.round(fs.statSync(path.join(OUT_DIR, 'registry.json')).size / 1024)
);
