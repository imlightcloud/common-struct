import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockFS = new Map<string, string>();

vi.mock('@tauri-apps/plugin-fs', () => ({
    readTextFile: vi.fn(async (path: string) => {
        if (!mockFS.has(path)) {
            throw new Error('File not found');
        }
        return mockFS.get(path)!;
    }),
    writeTextFile: vi.fn(async (path: string, data: string) => {
        mockFS.set(path, data);
    }),
    mkdir: vi.fn(async () => { /* noop - mock always succeeds */ }),
    BaseDirectory: {
        Resource: 1,
        AppData: 2,
        AppConfig: 3,
        AppLocalData: 4,
        Home: 5,
    },
}));

vi.mock('@/config/internal', () => ({
    default: {
        basics: {
            appName: 'testApp',
            displayName: 'Test App',
        },
        router: {
            fixedPages: [],
        },
    },
}));

vi.mock('@/config/app.json', () => ({
    default: {
        basics: {
            displayName: '基础设置',
            description: '应用程序的基础设置项集合',
            config: {
                displayAppName: {
                    display: '应用名称',
                    description: '自定义应用名称',
                    value: '我的程序',
                },
                displayFooter: {
                    display: '自定义页脚',
                    description: '自定义页脚信息，在屏幕右下角展示',
                    value: '我的程序',
                },
            },
        },
        AI: {
            displayName: 'AI设置',
            description: 'AI相关配置',
            config: {
                model: {
                    display: '模型',
                    description: '选择AI模型',
                    value: 'gpt-4',
                },
                temperature: {
                    display: '温度',
                    description: '生成温度',
                    value: '0.7',
                },
            },
        },
    },
}));

import { getInternalConfig, AC } from '@/config/lib';
import { writeTextFile, mkdir } from '@tauri-apps/plugin-fs';

beforeEach(() => {
    mockFS.clear();
    vi.clearAllMocks();
});

describe('getInternalConfig', () => {
    it('returns top-level module value', () => {
        const result = getInternalConfig('basics');
        expect(result).toEqual({
            appName: 'testApp',
            displayName: 'Test App',
        });
    });

    it('returns nested value with module.key format', () => {
        expect(getInternalConfig('basics.appName')).toBe('testApp');
        expect(getInternalConfig('basics.displayName')).toBe('Test App');
    });

    it('returns undefined for non-existent key', () => {
        expect(getInternalConfig('basics.nonExistent')).toBeUndefined();
    });

    it('returns undefined for non-existent module', () => {
        expect(getInternalConfig('nonexistent.key')).toBeUndefined();
    });

    it('returns undefined for empty string', () => {
        expect(getInternalConfig('')).toBeUndefined();
    });

    it('returns array values correctly', () => {
        expect(getInternalConfig('router.fixedPages')).toEqual([]);
    });
});

describe('AC class', () => {
    describe('constructor', () => {
        it('uses default AUC path from IC', () => {
            const ac = new AC();
            expect(ac).toBeDefined();
            // default path = .testApp/config/config.json from mocked IC.basics.appName
        });

        it('accepts custom AUC path', () => {
            const ac = new AC('custom/path/config.json');
            expect(ac).toBeDefined();
        });
    });

    describe('get', () => {
        it('returns ADC value when AUC does not exist', async () => {
            const ac = new AC();
            const result = await ac.get('basics.displayAppName');
            expect(result).toBe('我的程序');
        });

        it('returns AUC value when it exists (overrides ADC)', async () => {
            const ac = new AC();
            const aucContent = JSON.stringify({
                basics: {
                    config: {
                        displayAppName: { value: '用户自定义名称' },
                    },
                },
            });
            mockFS.set('.testApp/config/config.json', aucContent);

            const result = await ac.get('basics.displayAppName');
            expect(result).toBe('用户自定义名称');
        });

        it('falls back to ADC when AUC has partial data (missing key)', async () => {
            const ac = new AC();
            const aucContent = JSON.stringify({
                basics: {
                    config: {
                        displayFooter: { value: '自定义页脚' },
                    },
                },
            });
            mockFS.set('.testApp/config/config.json', aucContent);

            expect(await ac.get('basics.displayFooter')).toBe('自定义页脚'); // from AUC
            expect(await ac.get('basics.displayAppName')).toBe('我的程序'); // from ADC
        });

        it('returns ADC value when AUC JSON is malformed', async () => {
            const ac = new AC();
            mockFS.set('.testApp/config/config.json', '{ invalid json }');

            const result = await ac.get('basics.displayAppName');
            expect(result).toBe('我的程序');
        });

        it('returns undefined for non-existent key (neither AUC nor ADC)', async () => {
            const ac = new AC();
            const result = await ac.get('basics.nonExistent');
            expect(result).toBeUndefined();
        });

        it('returns undefined for non-existent module', async () => {
            const ac = new AC();
            const result = await ac.get('nonexistent.key');
            expect(result).toBeUndefined();
        });

        it('works with custom AUC path', async () => {
            const ac = new AC('custom/config.json');
            const aucContent = JSON.stringify({
                AI: {
                    config: {
                        model: { value: 'claude-4' },
                    },
                },
            });
            mockFS.set('custom/config.json', aucContent);

            const result = await ac.get('AI.model');
            expect(result).toBe('claude-4');
        });

        it('returns different module values from ADC', async () => {
            const ac = new AC();
            expect(await ac.get('AI.model')).toBe('gpt-4');
            expect(await ac.get('AI.temperature')).toBe('0.7');
        });
    });

    describe('set', () => {
        it('writes value to AUC when key exists in ADC', async () => {
            const ac = new AC();
            const result = await ac.set('basics.displayAppName', '新名称');

            expect(result).toBe(true);
            expect(writeTextFile).toHaveBeenCalled();

            const writtenData = mockFS.get('.testApp/config/config.json');
            expect(writtenData).toBeDefined();
            const parsed = JSON.parse(writtenData!);
            expect(parsed.basics.config.displayAppName.value).toBe('新名称');
        });

        it('returns false when key does not exist in ADC', async () => {
            const ac = new AC();
            const result = await ac.set('basics.nonExistent', 'value');
            expect(result).toBe(false);
            expect(writeTextFile).not.toHaveBeenCalled();
        });

        it('returns false for non-existent module', async () => {
            const ac = new AC();
            const result = await ac.set('nonexistent.key', 'value');
            expect(result).toBe(false);
        });

        it('creates directory on first write', async () => {
            const ac = new AC();
            await ac.set('basics.displayAppName', '值');

            expect(mkdir).toHaveBeenCalledWith(
                '.testApp/config',
                expect.objectContaining({ recursive: true }),
            );
        });

        it('preserves existing AUC entries when writing new ones', async () => {
            const ac = new AC();
            await ac.set('basics.displayAppName', '名称A');

            // Second write to a different key
            await ac.set('basics.displayFooter', '页脚A');

            const writtenData = mockFS.get('.testApp/config/config.json');
            const parsed = JSON.parse(writtenData!);
            expect(parsed.basics.config.displayAppName.value).toBe('名称A');
            expect(parsed.basics.config.displayFooter.value).toBe('页脚A');
        });

        it('overwrites existing AUC entry', async () => {
            const ac = new AC();
            await ac.set('basics.displayAppName', '第一次');
            await ac.set('basics.displayAppName', '第二次');

            const writtenData = mockFS.get('.testApp/config/config.json');
            const parsed = JSON.parse(writtenData!);
            expect(parsed.basics.config.displayAppName.value).toBe('第二次');
        });

        it('supports writing to different modules', async () => {
            const ac = new AC();
            await ac.set('basics.displayAppName', '名称');
            await ac.set('AI.model', 'claude');

            const writtenData = mockFS.get('.testApp/config/config.json');
            const parsed = JSON.parse(writtenData!);
            expect(parsed.basics.config.displayAppName.value).toBe('名称');
            expect(parsed.AI.config.model.value).toBe('claude');
        });

        it('handles empty key gracefully', async () => {
            const ac = new AC();
            const result = await ac.set('', 'value');
            expect(result).toBe(false);
        });

        it('handles key without dot gracefully', async () => {
            const ac = new AC();
            const result = await ac.set('basics', 'value');
            expect(result).toBe(false);
        });

        it('calls mkdir before writeTextFile on first write', async () => {
            const ac = new AC();
            await ac.set('basics.displayAppName', '值');

            const mkdirCallOrder = (mkdir as any).mock.invocationCallOrder[0];
            const writeFileCallOrder = (writeTextFile as any).mock.invocationCallOrder[0];
            expect(mkdirCallOrder).toBeLessThan(writeFileCallOrder);
        });
    });

    describe('get + set integration', () => {
        it('get returns the value set by set', async () => {
            const ac = new AC();

            await ac.set('basics.displayAppName', '集成测试值');
            const result = await ac.get('basics.displayAppName');

            expect(result).toBe('集成测试值');
        });

        it('set then get for different keys works independently', async () => {
            const ac = new AC();

            await ac.set('basics.displayAppName', '名称');
            await ac.set('basics.displayFooter', '页脚');

            expect(await ac.get('basics.displayAppName')).toBe('名称');
            expect(await ac.get('basics.displayFooter')).toBe('页脚');
            expect(await ac.get('AI.model')).toBe('gpt-4'); // ADC fallback
        });

        it('get returns ADC value for keys not set', async () => {
            const ac = new AC();

            await ac.set('basics.displayAppName', '自定义');

            // This key was not set, should use ADC
            expect(await ac.get('AI.temperature')).toBe('0.7');
        });

        it('set returns false and get returns ADC value for invalid key', async () => {
            const ac = new AC();

            const setResult = await ac.set('invalid.key', 'value');
            expect(setResult).toBe(false);

            const getResult = await ac.get('invalid.key');
            expect(getResult).toBeUndefined();
        });
    });
});
