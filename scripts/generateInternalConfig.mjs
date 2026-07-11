import { readdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname, basename, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');
const internalDir = resolve(rootDir, 'src/config/internal');
const outputFile = resolve(internalDir, '../internal.tsx');

export function generateConfig() {
    const entries = readdirSync(internalDir);
    const moduleFiles = entries.filter(f =>
        (f.endsWith('.tsx') || f.endsWith('.ts')) && f !== 'internal.tsx'
    );

    const imports = moduleFiles.map(f => {
        const name = basename(f, extname(f));
        return `import ${name} from './internal/${name}';`;
    });

    const icEntries = moduleFiles.map(f => {
        const name = basename(f, extname(f));
        return `    ${name},`;
    });

    const code = `${imports.join('\n')}
\nconst IC = {\n${icEntries.join('\n')}\n};\n\nexport default IC;\n`;

    writeFileSync(outputFile, code);
    console.log(`[internal-config] Generated internal.tsx with ${moduleFiles.length} module(s)`);
}

generateConfig();
