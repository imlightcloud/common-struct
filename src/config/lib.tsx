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
    private aucPath: string;

    constructor(aucPath?: string) {
        this.aucPath = aucPath ?? DEFAULT_AUC_PATH;
    }

    async get(key: string): Promise<any> {
        const [module, item] = key.split('.');
        if (!module || !item) { return undefined; }

        const adcValue = this.get_sync(key);

        try {
            const content = await readTextFile(this.aucPath, { baseDir: BaseDirectory.Resource });
            const auc = JSON.parse(content);
            const aucValue = auc[module]?.config?.[item]?.value;
            if (aucValue !== undefined) { return aucValue; }
        } catch { /* file doesn't exist or invalid JSON */ }

        return adcValue;
    }

    get_sync(key: string): any {
        const [module, item] = key.split('.');
        if (!module || !item) { return undefined; }
        return (ADC as Record<string, any>)[module]?.config?.[item]?.value;
    }

    async set(key: string, value: any): Promise<boolean> {
        const [module, item] = key.split('.');
        if (!module || !item) { return false; }

        const adcEntry = (ADC as Record<string, any>)[module]?.config?.[item];
        if (adcEntry === undefined) { return false; }

        let auc: any = {};
        try {
            const content = await readTextFile(this.aucPath, { baseDir: BaseDirectory.Resource });
            auc = JSON.parse(content);
        } catch { /* file doesn't exist, start fresh */ }

        if (!auc[module]) { auc[module] = {}; }
        if (!auc[module].config) { auc[module].config = {}; }
        auc[module].config[item] = { value };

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
