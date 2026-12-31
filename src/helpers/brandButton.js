export const BRAND_BUTTON_MARK_URL = 'https://developers.thedailyscore.site/favicon-32x32.png';
export const BRAND_BUTTON_PREVIEW_MARK = '/favicon-32x32.png';

export const BRAND_BUTTON_TEXT = {
  post: 'Post to The Daily Score',
  'sign-in': 'Sign in with The Daily Score',
};

export const DEFAULT_BRAND_BUTTON = {
  theme: 'ink',
  text: 'post',
  width: 'content',
  align: 'left',
};

export const brandButtonLabel = (options = DEFAULT_BRAND_BUTTON) => (
  BRAND_BUTTON_TEXT[options.text] || BRAND_BUTTON_TEXT.post
);

const escapeHtml = (value) => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

export const generateBrandButtonHtml = (options = DEFAULT_BRAND_BUTTON, markSrc = BRAND_BUTTON_MARK_URL) => {
  const label = escapeHtml(brandButtonLabel(options));
  const src = escapeHtml(markSrc);
  return `<button type="button" class="daily-score-button">\n  <img src="${src}" alt="" width="20" height="20" />\n  ${label}\n</button>`;
};

export const generateBrandButtonCss = (options = DEFAULT_BRAND_BUTTON) => {
  const paper = options.theme === 'paper';
  const full = options.width === 'full';
  const center = options.align === 'center';

  const lines = [
    '.daily-score-button {',
    '  display: inline-flex;',
    '  align-items: center;',
    `  justify-content: ${center ? 'center' : 'flex-start'};`,
    '  gap: 8px;',
    `  border: ${paper ? '1px solid #111111' : '0'};`,
    '  border-radius: 0;',
    `  background: ${paper ? '#FBF9F5' : '#111111'};`,
    `  color: ${paper ? '#111111' : '#FBF9F5'};`,
    '  padding: 8px 16px;',
    "  font-family: Inter, ui-sans-serif, system-ui, sans-serif;",
    '  font-size: 12px;',
    '  font-weight: 700;',
    '  letter-spacing: 0.12em;',
    '  text-transform: uppercase;',
    '  cursor: pointer;',
  ];
  if (full) lines.push('  width: 100%;');
  lines.push('}');
  lines.push('');
  lines.push('.daily-score-button img {');
  lines.push('  display: block;');
  lines.push('  width: 20px;');
  lines.push('  height: 20px;');
  lines.push('}');
  lines.push('');
  if (paper) {
    lines.push('.daily-score-button:hover {');
    lines.push('  background: #111111;');
    lines.push('  color: #FBF9F5;');
    lines.push('}');
  } else {
    lines.push('.daily-score-button:hover {');
    lines.push('  background: #9E2A2B;');
    lines.push('}');
  }
  return lines.join('\n');
};
