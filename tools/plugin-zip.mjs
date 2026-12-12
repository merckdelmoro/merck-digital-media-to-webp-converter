// Builds merck-digital-media-to-webp-converter.zip with only the files WordPress runs.
// `npm run plugin-zip` runs the build first, then this script.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import AdmZip from 'adm-zip';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SLUG = 'merck-digital-media-to-webp-converter';
const OUT = path.join(ROOT, `${SLUG}.zip`);

/** Files and folders shipped in the plugin. Anything else stays on your computer. */
const INCLUDE = [`${SLUG}.php`, 'readme.txt', 'LICENSE.txt', 'includes', 'build'];

const REQUIRED = [...INCLUDE, 'build/admin/index.js', 'build/admin/index.css', 'build/admin/index.asset.php'];
const missing = REQUIRED.filter((file) => !fs.existsSync(path.join(ROOT, file)));
if (missing.length) {
	console.error(`Missing ${missing.join(', ')}. Run "npm run build" first.`);
	process.exit(1);
}

const files = [];
const walk = (rel) => {
	const abs = path.join(ROOT, rel);
	if (fs.statSync(abs).isDirectory()) {
		for (const name of fs.readdirSync(abs).sort()) walk(`${rel}/${name}`);
	} else if (!rel.endsWith('.map')) {
		files.push(rel);
	}
};
INCLUDE.forEach(walk);

const zip = new AdmZip();
for (const rel of files) zip.addFile(`${SLUG}/${rel}`, fs.readFileSync(path.join(ROOT, rel)));
fs.rmSync(OUT, { force: true });
zip.writeZip(OUT);

console.log(`${SLUG}.zip: ${files.length} files, ${(fs.statSync(OUT).size / 1024).toFixed(0)} KB`);
for (const rel of files) console.log(`  ${rel}`);
