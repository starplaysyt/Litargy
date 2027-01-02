import fs from 'node:fs';
import path from 'node:path';

const SRC_DIR = path.resolve('src');
const OUTPUT_FILE = path.join(SRC_DIR, 'index.ts');

const IGNORE = ['index.ts', 'index.tsx', '__tests__', '.test.', '.stories.', '.d.ts'];

function getExports(dir) {
    let exports = [];
    const files = fs.readdirSync(dir, { withFileTypes: true });

    for (const file of files) {
        const fullPath = path.join(dir, file.name);

        if (IGNORE.some(ignored => file.name.includes(ignored))) continue;

        if (file.isDirectory()) {
            exports = exports.concat(getExports(fullPath));
        } else if (file.name.endsWith('.ts') || file.name.endsWith('.tsx')) {
            const relativePath = './' + path.relative(SRC_DIR, fullPath)
                .replace(/\\/g, '/')
                .replace(/\.tsx?$/, '');

            exports.push(`export * from '${relativePath}';`);
        }
    }
    return exports;
}

const lines = getExports(SRC_DIR);
fs.writeFileSync(OUTPUT_FILE, lines.join('\n') + '\n', 'utf-8');
console.log(`src/index.ts generated!`);