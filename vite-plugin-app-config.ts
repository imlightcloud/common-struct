import { watch } from 'node:fs';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, basename, extname } from 'node:path';
import type { Plugin } from 'vite';

function generateConfig(rootDir: string) {
    const appDir = resolve(rootDir, 'src/config/app');
    const outputFile = resolve(appDir, '../app.json');

    const entries = readdirSync(appDir);
    const moduleFiles = entries.filter(f =>
        f.endsWith('.json') && f !== 'app.json'
    );

    const config: Record<string, unknown> = {};

    for (const f of moduleFiles) {
        const name = basename(f, extname(f));
        const content = readFileSync(resolve(appDir, f), 'utf-8');
        config[name] = JSON.parse(content);
    }

    writeFileSync(outputFile, JSON.stringify(config, null, 2) + '\n');
    console.log(`[app-config] Generated app.json with ${moduleFiles.length} module(s)`);
}

export default function appConfigPlugin(rootDir: string): Plugin {
    return {
        name: 'vite-plugin-app-config',
        buildStart() {
            generateConfig(rootDir);
        },
        configureServer(server) {
            const appDir = resolve(rootDir, 'src/config/app');

            let debounceTimer: ReturnType<typeof setTimeout> | null = null;

            const watcher = watch(appDir, { recursive: true }, (_event, filename) => {
                if (filename && filename.endsWith('.json') && filename !== 'app.json') {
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
