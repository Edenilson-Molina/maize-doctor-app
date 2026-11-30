const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'src', 'content', 'thirdPartyLicenses.json');
const LICENSE_FILE = /^(licen[cs]e|copying|notice)([._-].*)?$/i;

const readPackage = (dir) => JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));

/**
 * Locates a dependency following Node's upward lookup.
 *
 * @param {string} from Directory of the dependent package.
 * @param {string} name Dependency name.
 * @returns {string|null} Directory of the dependency, or null when it is not installed.
 */
function resolveDependency(from, name) {
  for (let dir = from; dir.startsWith(root); dir = path.dirname(dir)) {
    const candidate = path.join(dir, 'node_modules', name);
    if (fs.existsSync(path.join(candidate, 'package.json'))) return candidate;
    if (dir === root) break;
  }
  return null;
}

/**
 * Concatenates the license and notice files shipped by a package.
 *
 * @param {string} dir Package directory.
 * @returns {string} Combined text, empty when the package ships none.
 */
function readLicenseText(dir) {
  return fs
    .readdirSync(dir)
    .filter((file) => LICENSE_FILE.test(file) && fs.statSync(path.join(dir, file)).isFile())
    .sort()
    .map((file) => fs.readFileSync(path.join(dir, file), 'utf8').replace(/\r\n/g, '\n').trim())
    .join('\n\n');
}

const visited = new Set();
const queue = Object.keys(readPackage(root).dependencies).map((name) => [root, name]);
const packages = new Map();
const texts = [];

while (queue.length) {
  const [from, name] = queue.shift();
  const dir = resolveDependency(from, name);
  if (!dir || visited.has(dir)) continue;
  visited.add(dir);

  const manifest = readPackage(dir);
  const text = readLicenseText(dir);
  if (text && !texts.includes(text)) texts.push(text);
  packages.set(`${manifest.name}@${manifest.version}`, {
    name: manifest.name,
    version: manifest.version,
    license:
      typeof manifest.license === 'string'
        ? manifest.license
        : (manifest.license?.type ?? 'Sin declarar'),
    text: text ? texts.indexOf(text) : null,
  });
  Object.keys(manifest.dependencies ?? {}).forEach((dependency) => queue.push([dir, dependency]));
}

const sorted = [...packages.values()].sort(
  (a, b) => a.name.localeCompare(b.name) || a.version.localeCompare(b.version),
);
fs.writeFileSync(output, `${JSON.stringify({ packages: sorted, texts })}\n`);
console.log(`${sorted.length} paquetes, ${texts.length} textos de licencia`);
