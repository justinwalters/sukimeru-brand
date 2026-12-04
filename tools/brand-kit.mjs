import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  chmodSync, copyFileSync, lstatSync, mkdirSync, mkdtempSync, readFileSync,
  readdirSync, renameSync, rmSync, utimesSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, extname, join, posix } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const packageFile = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const version = packageFile.version;
const releaseName = `sukimeru-brand-${version}.zip`;
const checksumName = `${releaseName}.sha256`;
const manifestName = 'SHA256SUMS';
const fixedDate = new Date('2000-01-01T00:00:00Z');
const iconSizes = [16, 32, 64, 180, 192, 512, 1024];
const iconFilename = (size) => size === 1024 ? 'app-icon-1024.png' : `icon-${size}.png`;

const logoFiles = [
  ...['lockup', 'wordmark'].flatMap((kind) =>
    ['ink', 'primary', 'reverse', 'white'].map((color) => `${kind}-${color}.svg`)),
  ...['lockup', 'wordmark'].flatMap((kind) =>
    ['primary', 'reverse'].map((color) => `${kind}-${color}.png`)),
  'symbol.svg', 'symbol-ink.svg', 'symbol-reverse.svg',
];
const kitFiles = [
  'ASSET-LICENSE.md', 'BRAND-GUIDELINES.md', 'CONTRIBUTING.md', 'README.md', 'brand-system.json',
  'docs/guide.md', 'docs/channel-guidance.md', 'docs/AI-HANDOFF.md', 'docs/README.md',
  'assets/tokens/sukimeru.css', 'assets/tokens/sukimeru.json',
  ...logoFiles.map((filename) => `production/logo/${filename}`),
  ...iconSizes.map((size) => `production/icons/${iconFilename(size)}`),
  'production/icons/app-icon.svg', 'production/icons/favicon-16.svg',
  'production/proofs/Sukimeru-identity.png', 'production/proofs/Sukimeru-identity.pdf',
  'production/proofs/Sukimeru-icon-proof.png',
  ...['social-card', 'email-header'].flatMap((name) =>
    ['png', 'svg'].map((format) => `production/applications/${name}.${format}`)),
  'templates/email-invitation.html', 'templates/decision-summary.md',
];

function sourceFiles() {
  const directory = 'assets/fonts';
  const fonts = readdirSync(join(root, directory));
  const isFont = (name) => /^IBM[-_]?Plex[-_]?Sans[-_]?(Light|Regular)\.(woff2|ttf|otf)$/i.test(name);
  const isLicense = (name) => /^(?:OFL|LICENSE(?:-IBM-Plex-Sans)?)\.(txt|md)$/i.test(name);
  assert(fonts.some((name) => isFont(name) && /light/i.test(name)), 'IBM Plex Sans Light is missing');
  assert(fonts.some((name) => isFont(name) && /regular/i.test(name)), 'IBM Plex Sans Regular is missing');
  assert(fonts.some(isLicense), 'IBM Plex Sans OFL license is missing');
  return [...kitFiles, ...fonts.filter((name) => isFont(name) || isLicense(name))
    .map((name) => `${directory}/${name}`)].sort();
}

function regularFile(base, file) {
  const segments = file.split('/');
  let current = base;
  for (const [index, segment] of segments.entries()) {
    assert(segment && segment !== '.' && segment !== '..', `Invalid file path: ${file}`);
    current = join(current, segment);
    const type = lstatSync(current);
    assert(index === segments.length - 1 ? type.isFile() : type.isDirectory(),
      `Expected a regular file without symlinks: ${file}`);
  }
  return current;
}

function sha256(data) {
  return createHash('sha256').update(data).digest('hex');
}

function checksum(data, file) {
  return `${sha256(data)}  ${file}\n`;
}

function command(file, args, options = {}) {
  return execFileSync(file, args, {
    maxBuffer: 32 * 1024 * 1024,
    ...options,
    env: { ...process.env, TZ: 'UTC', ...options.env },
  });
}

export function pngDimensions(data, filename) {
  assert(data.length > 33 && data.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))
    && data.readUInt32BE(8) === 13 && data.toString('ascii', 12, 16) === 'IHDR'
    && data.subarray(-12).equals(Buffer.from('0000000049454e44ae426082', 'hex')),
  `Invalid PNG structure: ${filename}`);
  const width = data.readUInt32BE(16);
  const height = data.readUInt32BE(20);
  assert(width > 0 && height > 0, `Invalid PNG dimensions: ${filename}`);
  return [width, height];
}

const svgElements = 'svg|title|desc|g|path|circle|rect|polygon|polyline|line|ellipse|defs|clipPath|mask|linearGradient|radialGradient|stop|use';
const permittedSvg = svgElements.split('|')
  .map((name) => `local-name()='${name}'`).join(' or ');
const svgQuery = `boolean(
  /*[local-name()='svg' and namespace-uri()='http://www.w3.org/2000/svg' and @viewBox]
  and //*[local-name()='path' or local-name()='circle' or local-name()='rect' or local-name()='polygon']
  and not(//*[namespace-uri()!='http://www.w3.org/2000/svg' or not(${permittedSvg})])
  and not(//@*[starts-with(local-name(),'on') or local-name()='style'
    or (local-name()='href' and not(starts-with(.,'#')))])
  and not(//text()[normalize-space(.) and not(parent::*[local-name()='title' or local-name()='desc'])])
)`;

export function inspectSvg(text, filename) {
  const withoutDeclaration = text.replace(/^\uFEFF?<\?xml\s[^?]*\?>/, '');
  const hasRemoteUrl = [...withoutDeclaration.matchAll(/url\(\s*(['"]?)(.*?)\1\s*\)/gi)]
    .some((match) => !match[2].startsWith('#'));
  assert(!hasRemoteUrl && !/<!\s*(?:DOCTYPE|ENTITY)|<\?|@import|font-family\s*=/i.test(withoutDeclaration),
    `SVG contains an external resource, font, or processing directive: ${filename}`);
  const result = spawnSync('xmllint', ['--nonet', '--xpath', svgQuery, '-'], {
    input: text, encoding: 'utf8',
  });
  if (result.error) throw new Error('SVG validation requires xmllint on PATH', { cause: result.error });
  assert(result.status === 0 && result.stdout.trim() === 'true',
    `Invalid or non-outlined SVG artwork: ${filename}${result.stderr ? `\n${result.stderr.trim()}` : ''}`);
}

const formerBrand = /decision[\s_-]*invitation|--di-|\bdi-(?:lockup|wordmark|mark|micro|stacked|icon)\b/i;
const heritage = /\b(?:heritage|historical|archive|archived|formerly|previous ?name|earlier identity|legacy|rename|renaming)\b/i;
const sensitive = /-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----|\b(?:sk-(?:proj-)?[A-Za-z0-9_-]{24,}|gh[pousr]_[A-Za-z0-9]{30,}|AKIA[A-Z0-9]{16})\b|(?:\/Users\/|\/Volumes\/|file:\/\/)|https?:\/\/(?:localhost|127\.0\.0\.1)\b/i;

export function inspectCopy(text, filename) {
  let heritageDepth = 7;
  for (const [index, line] of text.split(/\r?\n/).entries()) {
    const heading = /^(#{1,6})\s+(.+)/.exec(line);
    if (heading && heading[1].length <= heritageDepth) {
      heritageDepth = heritage.test(heading[2]) ? heading[1].length : 7;
    }
    assert(!formerBrand.test(line) || heritageDepth < 7 || heritage.test(line),
      `Former brand identifier outside a labeled heritage reference: ${filename}:${index + 1}`);
    assert(!sensitive.test(line), `Sensitive or machine-specific value: ${filename}:${index + 1}`);
  }
}

function validateSources(files) {
  const brand = JSON.parse(readFileSync(regularFile(root, 'brand-system.json'), 'utf8'));
  assert.equal(brand.name, 'Sukimeru', 'Unexpected brand name');
  assert.equal(brand.version, version, 'Brand manifest and package versions differ');
  assert.equal(brand.releaseStatus, 'approved', 'Brand manifest has not approved this release');
  assert.deepEqual(brand.identity.iconPixelSizes, iconSizes, 'Brand manifest has the wrong icon sizes');
  JSON.parse(readFileSync(regularFile(root, 'assets/tokens/sukimeru.json'), 'utf8'));

  const icons = new Map(iconSizes.map((size) => [`production/icons/${iconFilename(size)}`, size]));
  const included = new Set(files);
  for (const group of [brand.identity, brand.documentation, brand.artifacts]) {
    for (const path of Object.values(group)) {
      if (typeof path !== 'string' || !/^(?:assets|docs|production|templates)\//.test(path)) continue;
      assert(included.has(path), `Brand manifest resource is missing from the kit: ${path}`);
    }
  }
  for (const file of files) {
    const data = readFileSync(regularFile(root, file));
    assert(data.length > 0, `Empty source asset: ${file}`);
    const extension = extname(file);
    if (extension === '.png') {
      const dimensions = pngDimensions(data, file);
      const size = icons.get(file);
      if (size) assert.deepEqual(dimensions, [size, size], `Incorrect icon dimensions: ${file}`);
    }
    if (extension === '.pdf') {
      assert(data.subarray(0, 5).equals(Buffer.from('%PDF-')), `Invalid PDF header: ${file}`);
    }
    if (extension === '.svg') inspectSvg(data.toString('utf8'), file);
    if (['.svg', '.md', '.html', '.json', '.css', '.txt'].includes(extension)) {
      inspectCopy(data.toString('utf8'), file);
    }
    if (['.md', '.html', '.css'].includes(extension)) {
      for (const reference of siteReferences(data.toString('utf8'), extension)) {
        if (/^\{\{[a-z_]+\}\}$/.test(reference)) continue;
        const local = localReference(file, reference);
        if (!local) continue;
        assert(included.has(local.target) || files.some((path) => path.startsWith(`${local.target}/`)),
          `Missing kit link target: ${file} → ${reference}`);
      }
    }
  }
}

function stageFile(base, file, data) {
  const destination = join(base, file);
  mkdirSync(dirname(destination), { recursive: true });
  writeFileSync(destination, data);
  chmodSync(destination, 0o644);
  utimesSync(destination, fixedDate, fixedDate);
}

function mirrored(file) {
  return file.startsWith('assets/') || file.startsWith('production/');
}

function mirrorFiles(files) {
  return [...files.filter(mirrored), `releases/${releaseName}`, `releases/${checksumName}`];
}

function build(files) {
  const stage = mkdtempSync(join(tmpdir(), 'sukimeru-kit-'));
  const releaseDir = join(root, 'releases');
  const mirrorDir = join(root, 'site', 'brand-assets');
  const pendingMirror = mkdtempSync(join(dirname(mirrorDir), '.brand-assets-'));
  const pendingRelease = mkdtempSync(join(releaseDir, '.brand-release-'));
  try {
    const sums = [];
    for (const file of files) {
      const data = readFileSync(regularFile(root, file));
      stageFile(stage, file, data);
      sums.push(checksum(data, file));
      if (mirrored(file)) stageFile(pendingMirror, file, data);
    }
    stageFile(stage, manifestName, sums.join(''));
    const archive = join(pendingRelease, releaseName);
    command('zip', ['-q', '-X', '-D', '-0', archive, ...[manifestName, ...files].sort()], { cwd: stage });
    const sidecar = checksum(readFileSync(archive), releaseName);
    writeFileSync(join(pendingRelease, checksumName), sidecar);

    mkdirSync(join(pendingMirror, 'releases'));
    for (const file of [releaseName, checksumName]) {
      copyFileSync(join(pendingRelease, file), join(pendingMirror, 'releases', file));
      renameSync(join(pendingRelease, file), join(releaseDir, file));
    }
    rmSync(mirrorDir, { recursive: true, force: true });
    renameSync(pendingMirror, mirrorDir);
  } finally {
    for (const path of [stage, pendingMirror, pendingRelease]) rmSync(path, { recursive: true, force: true });
  }
  console.log(`Built releases/${releaseName} and site/brand-assets/`);
}

function validateRelease(files) {
  const archive = regularFile(root, `releases/${releaseName}`);
  const sidecar = readFileSync(regularFile(root, `releases/${checksumName}`), 'utf8');
  assert.equal(sidecar, checksum(readFileSync(archive), releaseName), 'Release checksum differs');
  const entries = command('unzip', ['-Z1', archive], { encoding: 'utf8' }).trimEnd().split(/\r?\n/);
  assert.deepEqual(entries, [manifestName, ...files].sort(), 'Release inventory differs');
  const sums = [];
  for (const file of files) {
    const content = command('unzip', ['-p', archive, file]);
    const expected = checksum(readFileSync(regularFile(root, file)), file);
    assert.equal(checksum(content, file), expected, `Release entry differs from source: ${file}`);
    sums.push(expected);
  }
  assert.equal(command('unzip', ['-p', archive, manifestName], { encoding: 'utf8' }),
    sums.join(''), 'Packaged artifact checksums differ');
}

function listFiles(base, folder = '') {
  return readdirSync(join(base, folder), { withFileTypes: true }).flatMap((entry) => {
    const path = posix.join(folder, entry.name);
    assert(entry.isDirectory() || entry.isFile(), `Unexpected file type: ${path}`);
    return entry.isDirectory() ? listFiles(base, path) : [path];
  });
}

function validateMirror(files) {
  const mirror = join(root, 'site', 'brand-assets');
  assert(lstatSync(mirror).isDirectory(), 'Site asset mirror is not a directory');
  const expected = mirrorFiles(files).sort();
  assert.deepEqual(listFiles(mirror).sort(), expected, 'Site asset inventory differs');
  for (const file of expected) {
    assert.equal(sha256(readFileSync(regularFile(mirror, file))),
      sha256(readFileSync(regularFile(root, file))), `Site asset differs: ${file}`);
  }
}

function siteReferences(text, format) {
  const references = [];
  if (format === '.md') {
    for (const link of text.matchAll(/\]\(\s*<?([^\s)>]+)>?(?:\s+"[^"]*")?\s*\)/g)) {
      references.push(link[1]);
    }
  }
  if (format === '.html') {
    const markup = text.replace(/<!--[\s\S]*?-->/g, '');
    for (const attribute of markup.matchAll(/\s(?:href|src|poster)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>\x60]+))/gi)) {
      references.push(attribute[1] ?? attribute[2] ?? attribute[3]);
    }
    for (const attribute of markup.matchAll(/\ssrcset\s*=\s*["']([^"']+)["']/gi)) {
      if (!attribute[1].startsWith('data:')) {
        references.push(...attribute[1].split(',').map((candidate) => candidate.trim().split(/\s+/)[0]));
      }
    }
  }
  if (format === '.css' || format === '.html') {
    const css = text.replace(/\/\*[\s\S]*?\*\//g, '');
    for (const match of css.matchAll(/url\(\s*["']?([^)"'\s]+)["']?\s*\)|@import\s+["']([^"']+)["']/gi)) {
      references.push(match[1] ?? match[2]);
    }
  }
  return references;
}

export function localReference(page, raw) {
  const value = raw.trim().replaceAll('&amp;', '&');
  assert(!/^(?:javascript|vbscript|file):/i.test(value), `Unsafe site reference: ${page} → ${raw}`);
  if (!value || /^[a-z][a-z\d+.-]*:|^\/\//i.test(value)) return null;
  const [destination, fragment] = value.split('#', 2);
  const path = decodeURIComponent(destination.split('?')[0]);
  assert(!path.startsWith('/') && !path.includes('\\'), `Non-portable site reference: ${page} → ${raw}`);
  const target = path ? posix.normalize(posix.join(posix.dirname(page), path)) : page;
  assert(target !== '..' && !target.startsWith('../'), `Site reference escapes the preview root: ${page} → ${raw}`);
  return { target: target.replace(/\/$/, ''), fragment: fragment && decodeURIComponent(fragment) };
}

function validateSite(files) {
  const site = join(root, 'site');
  const pages = listFiles(site).filter((file) => !file.startsWith('brand-assets/'));
  const published = new Set([...pages, ...mirrorFiles(files).map((file) => `brand-assets/${file}`)]);
  assert(published.has('index.html'), 'Brand preview is missing site/index.html');
  const siteText = new Map();
  for (const file of pages) {
    const format = extname(file);
    assert(['.html', '.css', '.js', '.md'].includes(format), `Unexpected public site file: ${file}`);
    const text = readFileSync(regularFile(site, file), 'utf8');
    inspectCopy(text, `site/${file}`);
    siteText.set(file, text);
  }

  for (const [file, text] of siteText) {
    for (const reference of siteReferences(text, extname(file))) {
      const local = localReference(file, reference);
      if (!local) continue;
      const index = posix.join(local.target, 'index.html');
      const target = published.has(local.target) ? local.target : index;
      assert(published.has(target), `Missing site link target: site/${file} → ${reference}`);
      if (!local.fragment || !target.endsWith('.html')) continue;
      const ids = [...siteText.get(target).matchAll(/\sid\s*=\s*(?:"([^"]+)"|'([^']+)')/gi)]
        .map((match) => match[1] ?? match[2]);
      assert(ids.includes(local.fragment), `Missing site fragment: site/${file} → ${reference}`);
    }
  }
}

function run(action) {
  assert(['build', 'validate', 'release'].includes(action), 'Usage: node tools/brand-kit.mjs build|validate|release');
  const files = sourceFiles();
  validateSources(files);
  validateSite(files);
  if (action !== 'validate') build(files);
  if (action !== 'build') {
    validateRelease(files);
    validateMirror(files);
    console.log(`Validated ${files.length} canonical files, seven icon sizes, the offline preview, and release checksums.`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    run(process.argv[2]);
  } catch (error) {
    console.error(`Brand kit: ${error.message}`);
    process.exitCode = 1;
  }
}
