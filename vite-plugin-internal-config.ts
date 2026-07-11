import { watch } from 'node:fs';
import { readdirSync, writeFileSync } from 'node:fs';
import { resolve, basename, extname } from 'node:path';
import type { Plugin } from 'vite';

function generateConfig(rootDir: string) {
    const internalDir = resolve(rootDir, 'src/config/internal');
    const outputFile = resolve(internalDir, '../internal.tsx');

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

export default function internalConfigPlugin(rootDir: string): Plugin {
    return {
        name: 'vite-plugin-internal-config',
        buildStart() {
            generateConfig(rootDir);
        },
        configureServer(server) {
            const internalDir = resolve(rootDir, 'src/config/internal');

            let debounceTimer: ReturnType<typeof setTimeout> | null = null;

            const watcher = watch(internalDir, { recursive: true }, (_event, filename) => {
                if (filename && (filename.endsWith('.tsx') || filename.endsWith('.ts'))) {
                    if (debounceTimer) { clearTimeout(debounceTimer); }
                    debounceTimer = setTimeout(() => {
                        generateConfig(rootDir);
                    }, 100);
                }
            });

            server.httpServer?.on('close', () => {
                watcher.close();
                if (debounceTimer) { clearTimeout(debounceTimer); }
            });
        },
    };
}
