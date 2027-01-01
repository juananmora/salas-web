import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (path) => readFileSync(new URL(`../public/${path}`, import.meta.url), 'utf8');
const css = read('styles.css').replace(/\/\*[\s\S]*?\*\//g, '');
const html = read('index.html');
const header = html.match(/<header[\s\S]*?<\/header>/)[0];
const footer = html.match(/<footer[\s\S]*?<\/footer>/)[0];

const variables = Object.fromEntries([...css.matchAll(/--([a-z-]+):\s*(#[0-9a-f]{6})\s*;/gi)].map((m) => [m[1], m[2]]));
const rules = [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)].map((m) => ({
  selectors: m[1].split(',').map((s) => s.trim()),
  body: m[2],
}));
const findRule = (selector) => {
  const rule = rules.find((r) => r.selectors.includes(selector));
  assert.ok(rule, `falta la regla ${selector}`);
  return rule.body;
};

const channel = (hex, at) => {
  const c = parseInt(hex.slice(at, at + 2), 16) / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const luminance = (hex) => 0.2126 * channel(hex, 1) + 0.7152 * channel(hex, 3) + 0.0722 * channel(hex, 5);
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const colorOf = (name) => {
  assert.ok(variables[name], `falta la variable --${name}`);
  return variables[name];
};

test('links and buttons show a visible focus indicator', () => {
  for (const selector of ['a:focus-visible', 'button:focus-visible']) {
    assert.match(findRule(selector), /outline:\s*\d+px solid/, `${selector} sin indicador de foco`);
  }
});

test('text and control colours meet WCAG AA', () => {
  const pairs = [
    ['text', 'bg', 4.5],
    ['muted', 'bg', 4.5],
    ['accent', 'bg', 4.5],
    ['text', 'surface', 4.5],
    ['muted', 'surface', 4.5],
    ['brand-text', 'brand-bg', 4.5],
    ['brand-text', 'accent', 4.5],
    ['error', 'bg', 4.5],
    ['focus', 'bg', 3],
  ];
  for (const [fg, bg, min] of pairs) {
    const ratio = contrast(colorOf(fg), colorOf(bg));
    assert.ok(ratio >= min, `--${fg} sobre --${bg} da ${ratio.toFixed(2)}:1, mínimo ${min}:1`);
  }
});

test('the page has a title and a place for the version', () => {
  assert.match(header, /<h1>[^<]+<\/h1>/);
  assert.match(footer, /id="version"/);
});

test('no fixed width wider than a 360 px phone, so nothing scrolls sideways', () => {
  const fixed = [...css.matchAll(/(?<![-\w])(?:min-)?width:\s*(\d+)px/g)].map((m) => Number(m[1]));
  assert.ok(fixed.every((px) => px <= 360), `anchos fijos mayores de 360 px: ${fixed}`);
});

test('AVISO AC-04 the outage alert is a role alert, apart from the status line', () => {
  assert.match(html, /<div id="outage" role="alert"><\/div>/);
  assert.match(html, /<p id="status" role="status">/);
  assert.match(findRule('#outage'), /border:[^;]*var\(--error\)/);
});
