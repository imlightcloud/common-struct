import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname, basename, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');
const appDir = resolve(rootDir, 'src/config/app');
const outputFile = resolve(appDir, '../app.json');

export function generateConfig() {
    const entries = readdirSync(appDir);
    const moduleFiles = entries.filter(f =>
        f.endsWith('.json') && f !== 'app.json'
    );

    const config = {};

    for (const f of moduleFiles) {
        const name = basename(f, extname(f));
        const content = readFileSync(resolve(appDir, f), 'utf-8');
        config[name] = JSON.parse(content);
    }

    writeFileSync(outputFile, JSON.stringify(config, null, 2) + '\n');
    console.log(`[app-config] Generated app.json with ${moduleFiles.length} module(s)`);
}

generateConfig();
