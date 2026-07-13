import IC from '@/config/internal';
import ADC from '@/config/app.json';
import { readTextFile, writeTextFile, mkdir } from '@tauri-apps/plugin-fs';
import { BaseDirectory } from '@tauri-apps/plugin-fs';

function getInternalConfig(key: string): any {
    const parts = key.split('.');
    let current: any = IC;
    for (const part of parts) {
        if (current === undefined || current === null) { return undefined; }
        current = current[part];
    }
    return current;
}

const DEFAULT_AUC_PATH = `.${getInternalConfig('basics.appName')}/config/config.json`;

class AC {
    private static _cache: Map<string, Record<string, any>> = new Map();
    private aucPath: string;

    constructor(aucPath?: string) {
        this.aucPath = aucPath ?? DEFAULT_AUC_PATH;
    }

    /** Preload AUC file into memory. Call once at startup before any get/set. */
    static async init(aucPath?: string): Promise<void> {
        const path = aucPath ?? DEFAULT_AUC_PATH;
        try {
            const content = await readTextFile(path, { baseDir: BaseDirectory.Resource });
            AC._cache.set(path, JSON.parse(content));
        } catch { /* file doesn't exist or invalid JSON — cache stays empty, get() falls back to ADC */ }
    }

    /** Return all config values as a flat map (e.g. "basics.displayAppName" → "示例程序"). Uses get() so AUC overrides apply. */
    getAllConfig(): Record<string, any> {
        const result: Record<string, any> = {};
        for (const [moduleName, moduleData] of Object.entries(ADC)) {
            const config = (moduleData as any).config;
            if (!config) continue;
            for (const key of Object.keys(config as Record<string, any>)) {
                result[`${moduleName}.${key}`] = this.get(`${moduleName}.${key}`);
            }
        }
        return result;
    }

    /** Synchronous get: AUC → ADC. Disabled fields skip AUC unless allowDisabledSettingsOverride is true. */
    get(key: string): any {
        const [module, item] = key.split('.');
        if (!module || !item) { return undefined; }

        const adcEntry = (ADC as Record<string, any>)[module]?.config?.[item];
        const isDisabled = adcEntry?.disabled === true;

        if (!isDisabled || getInternalConfig('basics.allowDisabledSettingsOverride')) {
            const cached = AC._cache.get(this.aucPath);
            if (cached) {
                const aucValue = cached[module]?.config?.[item]?.value;
                if (aucValue !== undefined) { return aucValue; }
            }
        }

        return adcEntry?.value;
    }

    async set(key: string, value: any): Promise<boolean> {
        const [module, item] = key.split('.');
        if (!module || !item) { return false; }

        const adcEntry = (ADC as Record<string, any>)[module]?.config?.[item];
        if (adcEntry === undefined) { return false; }

        let auc: any = AC._cache.get(this.aucPath) ?? {};
        if (!auc[module]) { auc[module] = {}; }
        if (!auc[module].config) { auc[module].config = {}; }
        auc[module].config[item] = { value };

        // Update in-memory cache immediately
        AC._cache.set(this.aucPath, auc);

        const lastSep = this.aucPath.lastIndexOf('/');
        if (lastSep > 0) {
            try {
                await mkdir(this.aucPath.substring(0, lastSep), {
                    baseDir: BaseDirectory.Resource,
                    recursive: true,
                });
            } catch { /* dir already exists */ }
        }

        await writeTextFile(this.aucPath, JSON.stringify(auc, null, 2), {
            baseDir: BaseDirectory.Resource,
        });
        return true;
    }
}

export { getInternalConfig, AC };
