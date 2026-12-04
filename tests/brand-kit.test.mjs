import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { inspectCopy, inspectSvg, localReference, pngDimensions } from '../tools/brand-kit.mjs';

const load = (filename) => readFileSync(new URL(`../${filename}`, import.meta.url));

test('source artwork parses as SVG and uses outlined lettering', () => {
  inspectSvg(load('production/logo/lockup-primary.svg').toString(), 'lockup-primary.svg');
  assert.deepEqual(pngDimensions(load('production/icons/icon-64.png'), 'icon-64.png'), [64, 64]);
  assert.throws(() => pngDimensions(load('production/icons/icon-64.png').subarray(0, 32), 'truncated.png'),
    /Invalid PNG structure/);
});

test('SVG validation rejects malformed XML, living type, and resource loading', () => {
  const start = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10">';
  const path = '<path d="M0 0 H10 V10 Z"/>';
  const fixtures = [
    [`${start}${path}<text>Sukimeru</text></svg>`, /non-outlined SVG/],
    [`${start}${path}</g></svg>`, /non-outlined SVG/],
    [`${start}${path}<use href="https://example.com/shapes.svg#mark"/></svg>`, /non-outlined SVG/],
    [`<!DOCTYPE svg SYSTEM "https://example.com/unavailable.dtd">${start}${path}</svg>`, /external resource/],
    [`${start}${path}<g fill="url(https://example.com/gradient.svg#x)"/></svg>`, /external resource/],
    [`${start}${path}Sukimeru</svg>`, /non-outlined SVG/],
  ];
  for (const [source, expected] of fixtures) assert.throws(() => inspectSvg(source, 'fixture.svg'), expected);
  inspectSvg(`${start}<title>Sukimeru</title>${path}</svg>`, 'outline.svg');
});

test('legacy names stay in labeled heritage copy', () => {
  inspectCopy('## Heritage\nThe former identity was DecisionInvitation.\n### Background\nDecision Invitation.\n', 'guide.md');
  assert.throws(() => inspectCopy('## Heritage\nDecisionInvitation\n## Brand\nDecisionInvitation', 'guide.md'),
    /Former brand identifier outside a labeled heritage reference: guide.md:4/);
  assert.throws(() => inspectCopy('file:///Users/designer/source.svg', 'asset.css'), /Sensitive or machine-specific value/);
});

test('preview resolves relative URLs and rejects references outside the public site', () => {
  assert.deepEqual(localReference('sub/brand.html', '../brand-assets/open%20icon.svg#mark'),
    { target: 'brand-assets/open icon.svg', fragment: 'mark' });
  assert.deepEqual(localReference('index.html', '#design'), { target: 'index.html', fragment: 'design' });
  assert.equal(localReference('README.md', 'production/logo/').target, 'production/logo');
  assert.equal(localReference('index.html', 'https://example.com/'), null);
  assert.throws(() => localReference('index.html', '../archive/brand.zip'), /escapes the preview root/);
  assert.throws(() => localReference('index.html', '/assets/logo.svg'), /Non-portable site reference/);
  assert.throws(() => localReference('index.html', '%2Fassets/logo.svg'), /Non-portable site reference/);
  assert.throws(() => localReference('index.html', 'javascript:alert(1)'), /Unsafe site reference/);
});
