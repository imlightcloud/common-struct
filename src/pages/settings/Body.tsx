import { Fragment, useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, animate as motionAnimate } from "motion/react";
import { AC } from "@/config/lib";
import ADC from "@/config/app.json";
import Card from "@/component/Card";
import { anim } from "@/config/animation";
import { getSettingsModule, onSettingsModuleChange } from "./Side";
import { changePage } from "../lib";
import { toast } from "sonner";
import HCard from "@/component/HCard";

function getMeta(moduleKey: string) {
    const m = (ADC as Record<string, any>)[moduleKey];
    return m ? { displayName: m.displayName as string, description: m.description as string } : null;
}
function getConfig(moduleKey: string): Record<string, { display: string; description: string; value: any }> {
    return (ADC as Record<string, any>)[moduleKey]?.config ?? {};
}

function linkify(text: string): React.ReactNode[] {
    const lines = text.split('\n');
    return lines.flatMap((line, li) => {
        const parts = line.split(/(https?:\/\/\S+)/g);
        const nodes = parts.map((part, i) => {
            if (i % 2 === 0) return <Fragment key={i}>{part}</Fragment>;
            return <a key={i} href={part} className="text-primary" target="_blank" rel="noopener noreferrer">{part}</a>;
        });
        if (li > 0) nodes.unshift(<br key={`br-${li}`} />);
        return nodes;
    });
}

export default function Body() {
    const [selected, setSelected] = useState(getSettingsModule);
    const [original] = useState(() => new AC().getAllConfig());
    const [formValues, setFormValues] = useState<Record<string, any>>(() => new AC().getAllConfig());
    const contentRef = useRef<HTMLDivElement>(null);

    useEffect(() => onSettingsModuleChange(() => setSelected(getSettingsModule())), []);

    const meta = getMeta(selected);
    const mod = (ADC as Record<string, any>)[selected];
    const reload = mod?.reload === true;
    const goHome = mod?.changePage !== false;

    let saveLabel = "保存设置";
    if (reload) {
        saveLabel = "保存并重载程序";
    } else if (goHome) {
        saveLabel = "保存并回到主页";
    }

    const config = getConfig(selected);
    const entries = Object.entries(config).sort(([, a], [, b]) => {
        const aBool = typeof a.value === 'boolean';
        const bBool = typeof b.value === 'boolean';
        return aBool === bBool ? 0 : aBool ? 1 : -1;
    });

    const update = (fullKey: string, value: any) => {
        setFormValues(prev => ({ ...prev, [fullKey]: value }));
    };

    const handleSave = async () => {
        const ac = new AC();
        for (const [key, value] of Object.entries(formValues)) {
            const orig = original[key];
            if (String(value) !== String(orig)) {
                const typed = typeof orig === 'number' ? Number(value) : value;
                await ac.set(key, typed);
            }
        }
        toast.success("修改成功！");

        if (reload) {
            window.location.reload();
        } else if (goHome) {
            changePage("home", true, true);
        }
    };

    const handleEnterComplete = () => {
        if (!contentRef.current) return;
        const els = contentRef.current.querySelectorAll<HTMLElement>(':scope > *');
        // reset in case CSS didn't apply cleanly
        els.forEach(c => { c.style.opacity = '0'; });
        for (let i = 0; i < els.length; i++) {
            motionAnimate(els[i],
                { y: [anim.bodyY, 0], opacity: [0, 1] },
                { type: "spring", visualDuration: anim.bodySpringDuration, bounce: anim.bodySpringBounce, delay: i * anim.bodyStagger }
            );
        }
    };

    return (
        <AnimatePresence mode="wait">
            <motion.div
                key={selected}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: anim.bodyFade }}
                onAnimationComplete={handleEnterComplete}
            >
                <div ref={contentRef} className="*:opacity-0">
                    {meta && (
                        <Card className="flex flex-col gap-2 text-sm">
                            <h1 className="text-2xl">{meta.displayName}</h1>
                            <p>
                                {meta.description.split('(dev)').map((part, i) => (
                                    <Fragment key={i}>{i > 0 && <span className="badge badge-outline badge-error mr-1 badge-xs">调试专用</span>}{linkify(part)}</Fragment>
                                ))}
                            </p>
                        </Card>
                    )}
                    
                    <HCard className="flex flex-col gap-2 text-sm" head="设置项" expand={ true }>
                        <button className="w-full btn btn-primary mt-0.5" onClick={handleSave}>
                            {saveLabel}
                        </button>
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
                    </HCard>
                </div>
            </motion.div>
        </AnimatePresence>
    );
}

// ---- field renderers ----

function TextField({ item, value, onChange }: {
    item: { display: string; description: string; value: any; disabled?: boolean };
    value: any; onChange: (v: string) => void;
}) {
    const disabled = !!item.disabled;
    return (
        <label className={`input w-full h-8 outline-0${disabled ? ' cursor-not-allowed' : ''}`}>
            <span className="label">{item.display}</span>
            <input type="text" placeholder={item.description} value={value ?? ''}
                disabled={disabled}
                onChange={e => onChange(e.target.value)} />
        </label>
    );
}

function BoolField({ item, value, onChange }: {
    item: { display: string; description: string; value: any; disabled?: boolean };
    value: any; onChange: (v: boolean) => void;
}) {
    const disabled = !!item.disabled;
    return (
        <div className="flex items-center gap-2">
            <label className="text-base-content">{item.display}：</label>
            <div className="tooltip tooltip-right" data-tip={item.description}>
                <label className={`toggle text-base-content${disabled ? ' cursor-not-allowed' : ''}`}>
                    <input type="checkbox" checked={!!value}
                        disabled={disabled}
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
