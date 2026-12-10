import { readFileSync } from 'node:fs';

// `ng test` runs from the project root.
const tokensScss = readFileSync('src/styles/_tokens.scss', 'utf8');

/** Reads `--name: #rrggbb;` custom property declarations from the token file. */
function readTokens(scss: string): Map<string, string> {
  const tokens = new Map<string, string>();
  for (const match of scss.matchAll(/--([a-z-]+):\s*(#[0-9a-fA-F]{6});/g)) {
    tokens.set(match[1], match[2].toLowerCase());
  }
  return tokens;
}

function luminance(hex: string): number {
  const channels = [1, 3, 5]
    .map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
    .map((value) => (value <= 0.03928 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4)));
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

/** WCAG 2.x contrast ratio between two #rrggbb colours. */
function contrastRatio(a: string, b: string): number {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
}

describe('design tokens', () => {
  const tokens = readTokens(tokensScss);
  const token = (name: string): string => {
    const value = tokens.get(name);
    if (!value) {
      throw new Error(`Token --${name} not found or not a #rrggbb colour`);
    }
    return value;
  };

  it('reads the tokens from the SCSS file', () => {
    expect(tokens.size).toBeGreaterThan(15);
  });

  // [foreground, background, minimum ratio]: 4.5 for text (WCAG AA), 3 for focus indicators and UI shapes.
  it.each<[string, string, number]>([
    ['#ffffff', 'color-primary', 4.5],
    ['color-text', 'color-bg', 4.5],
    ['color-text', 'color-surface', 4.5],
    ['color-text-muted', 'color-bg', 4.5],
    ['color-text-muted', 'color-surface', 4.5],
    ['color-nav-text', 'color-nav-bg', 4.5],
    ['color-nav-text', 'color-nav-active-bg', 4.5],
    ['#ffffff', 'color-nav-active-bg', 4.5],
    ['color-success-text', 'color-success-bg', 4.5],
    ['color-warning-text', 'color-warning-bg', 4.5],
    ['color-danger-text', 'color-danger-bg', 4.5],
    ['color-neutral-text', 'color-neutral-bg', 4.5],
    ['color-primary', 'color-bg', 4.5],
    ['color-focus', 'color-surface', 3],
    ['color-nav-focus', 'color-nav-bg', 3],
    ['color-nav-accent', 'color-nav-bg', 3],
    ['color-chart-success', 'color-surface', 3],
    ['color-chart-warning', 'color-surface', 3],
    ['color-chart-danger', 'color-surface', 3],
  ])('%s on %s has a contrast ratio of at least %s:1', (foreground, background, minimum) => {
    const fg = foreground.startsWith('#') ? foreground : token(foreground);
    expect(contrastRatio(fg, token(background))).toBeGreaterThanOrEqual(minimum);
  });

  it('computes the contrast ratio correctly for known values', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contrastRatio('#0f8b7e', '#ffffff')).toBeCloseTo(4.19, 1);
  });
});
