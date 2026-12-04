export const BUILTIN_FONT_GROUPS = [
  {
    label: 'Portal & Devanagari Fonts',
    fonts: [
      { label: 'Noto Sans Devanagari (Hindi)', value: "'Noto Sans Devanagari', sans-serif" },
      { label: 'Noto Serif Devanagari (Hindi Serif)', value: "'Noto Serif Devanagari', serif" },
      { label: 'Plus Jakarta Sans (Display)', value: "'Plus Jakarta Sans', sans-serif" },
      { label: 'DM Sans (Body)', value: "'DM Sans', sans-serif" },
      { label: 'JetBrains Mono (Tabular)', value: "'JetBrains Mono', monospace" },
    ],
  },
  {
    label: 'Classic Print & Editorial',
    fonts: [
      { label: 'Georgia (Editorial Serif)', value: "Georgia, 'Times New Roman', serif" },
      { label: 'Times New Roman', value: "'Times New Roman', Times, serif" },
      { label: 'Arial / Helvetica', value: 'Arial, Helvetica, sans-serif' },
      { label: 'Verdana', value: 'Verdana, Geneva, sans-serif' },
      { label: 'Trebuchet MS', value: "'Trebuchet MS', sans-serif" },
      { label: 'Courier New (Mono)', value: "'Courier New', Courier, monospace" },
    ],
  },
];

export const FONT_STYLE_OPTIONS = [
  { label: 'Light (300)', weight: '300', style: 'normal' },
  { label: 'Regular (400)', weight: '400', style: 'normal' },
  { label: 'Medium (500)', weight: '500', style: 'normal' },
  { label: 'SemiBold (600)', weight: '600', style: 'normal' },
  { label: 'Bold (700)', weight: '700', style: 'normal' },
  { label: 'ExtraBold (800)', weight: '800', style: 'normal' },
  { label: 'Italic (400)', weight: '400', style: 'italic' },
  { label: 'Medium Italic (500)', weight: '500', style: 'italic' },
  { label: 'Bold Italic (700)', weight: '700', style: 'italic' },
];

export function deriveFontFamilyName(originalName = '') {
  const withoutExt = String(originalName).replace(/\.(ttf|otf|woff2?|eot)$/i, '');
  const cleaned = withoutExt
    .replace(/[_-]+/g, ' ')
    .replace(/['"`\\<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned.slice(0, 64) || 'Custom Font';
}

export function formatCssFontFamily(familyName) {
  const safe = String(familyName || 'Custom Font').replace(/['"`\\]/g, '').trim() || 'Custom Font';
  return `'${safe}', sans-serif`;
}

export function detectFontFormat(fileExtension = '', mimeType = '') {
  const ext = String(fileExtension).toLowerCase().replace(/^\./, '');
  const mime = String(mimeType).toLowerCase();
  if (ext === 'woff2' || mime.includes('woff2')) return 'woff2';
  if (ext === 'woff' || mime.includes('woff')) return 'woff';
  if (ext === 'otf' || mime.includes('otf') || mime.includes('opentype')) return 'opentype';
  return 'truetype';
}

export function isFontAsset(asset) {
  if (!asset) return false;
  if (asset.assetCategory === 'font') return true;
  const mime = String(asset.mimeType || '').toLowerCase();
  if (mime.startsWith('font/')) return true;
  return /\.(ttf|otf|woff2?)$/i.test(String(asset.originalName || ''));
}

export function getCustomFontOptions(assets = []) {
  const seen = new Set();
  const list = [];
  for (const asset of assets) {
    if (!isFontAsset(asset)) continue;
    const family = asset.fontFamilyName || deriveFontFamilyName(asset.originalName);
    const value = formatCssFontFamily(family);
    if (seen.has(value)) continue;
    seen.add(value);
    list.push({
      id: asset.id,
      label: family,
      value,
      originalName: asset.originalName,
      format: detectFontFormat(asset.fileExtension, asset.mimeType),
    });
  }
  return list;
}

export function buildFontFaceCss(assets = [], resolveUrlFn = (u) => u) {
  const rules = [];
  for (const asset of assets) {
    if (!isFontAsset(asset)) continue;
    const family = (asset.fontFamilyName || deriveFontFamilyName(asset.originalName)).replace(
      /['"`\\]/g,
      ''
    );
    const src = asset.dataUrl || resolveUrlFn(asset.url || '');
    if (!src) continue;
    const format = detectFontFormat(asset.fileExtension, asset.mimeType);
    rules.push(
      `@font-face {\n  font-family: '${family}';\n  src: url('${src}') format('${format}');\n  font-weight: 100 900;\n  font-style: normal;\n  font-display: swap;\n}`
    );
  }
  return rules.join('\n');
}

export function syncCustomFontFaces(assets = [], resolveUrlFn = (u) => u) {
  if (typeof document === 'undefined') return;
  const styleId = 'patrika-custom-fonts';
  let styleEl = document.getElementById(styleId);
  const cssText = buildFontFaceCss(assets, resolveUrlFn);
  if (!cssText) {
    if (styleEl) styleEl.textContent = '';
    return;
  }
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = styleId;
    document.head.appendChild(styleEl);
  }
  if (styleEl.textContent !== cssText) {
    styleEl.textContent = cssText;
  }
}
