import { useState, useEffect } from "react";
import { AC } from "@/config/lib";
import ADC from "@/config/app.json";
import Card from "@/component/Card";
import { getSettingsModule, onSettingsModuleChange } from "./Side";

function getMeta(moduleKey: string) {
    const m = (ADC as Record<string, any>)[moduleKey];
    return m ? { displayName: m.displayName as string, description: m.description as string } : null;
}
function getConfig(moduleKey: string): Record<string, { display: string; description: string; value: any }> {
    return (ADC as Record<string, any>)[moduleKey]?.config ?? {};
}

export default function Body() {
    const [selected, setSelected] = useState(getSettingsModule);
    const [original] = useState(() => new AC().getAllConfig());
    const [formValues, setFormValues] = useState<Record<string, any>>(() => new AC().getAllConfig());

    useEffect(() => onSettingsModuleChange(() => setSelected(getSettingsModule())), []);

    const meta = getMeta(selected);
    const config = getConfig(selected);
    const entries = Object.entries(config);

    const update = (fullKey: string, value: any) => {
        setFormValues(prev => ({ ...prev, [fullKey]: value }));
    };

    const handleSave = async () => {
        const ac = new AC();
        for (const [key, value] of Object.entries(formValues)) {
            const orig = original[key];
            if (String(value) !== String(orig)) {
                // preserve original type (numbers come from input as strings)
                const typed = typeof orig === 'number' ? Number(value) : value;
                await ac.set(key, typed);
            }
        }
        location.reload();
    };

    return (
        <>
            {meta && (
                <Card className="flex flex-col gap-2 text-sm">
                    <h1 className="text-2xl">{meta.displayName}</h1>
                    <p>{meta.description}</p>
                </Card>
            )}

            <button className="w-full btn btn-primary -my-2" onClick={handleSave}>
                保存全部
            </button>

            <Card className="flex flex-col gap-2 text-sm">
                {entries.length === 0 && (
                    <p className="text-base-content/60">此模块暂无可配置项。</p>
                )}
                {entries.map(([key, item]) => {
                    const fullKey = `${selected}.${key}`;
                    const val = formValues[fullKey] ?? item.value;
                    return typeof item.value === 'boolean'
                        ? <BoolField key={key} item={item} value={val} onChange={v => update(fullKey, v)} />
                        : <TextField key={key} item={item} value={val} onChange={v => update(fullKey, v)} />;
                })}
            </Card>
        </>
    );
}

// ---- field renderers ----

function TextField({ item, value, onChange }: {
    item: { display: string; description: string; value: any };
    value: any; onChange: (v: string) => void;
}) {
    return (
        <label className="input w-full h-8 outline-0">
            <span className="label">{item.display}</span>
            <input type="text" placeholder={item.description} value={value ?? ''}
                onChange={e => onChange(e.target.value)} />
        </label>
    );
}

function BoolField({ item, value, onChange }: {
    item: { display: string; description: string; value: any };
    value: any; onChange: (v: boolean) => void;
}) {
    return (
        <div className="flex items-center gap-2">
            <label className="text-base-content">{item.display}：</label>
            <div className="tooltip tooltip-right" data-tip={item.description}>
                <label className="toggle text-base-content">
                    <input type="checkbox" checked={!!value}
                        onChange={e => onChange(e.target.checked)} />
                    <svg aria-label="disabled" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
                        fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M18 6 6 18" />
                        <path d="m6 6 12 12" />
                    </svg>
                    <svg aria-label="enabled" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                        <g strokeLinejoin="round" strokeLinecap="round" strokeWidth="4" fill="none" stroke="currentColor">
                            <path d="M20 6 9 17l-5-5"></path>
                        </g>
                    </svg>
                </label>
            </div>
        </div>
    );
}
