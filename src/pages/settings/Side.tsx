import { useState, useEffect } from "react";
import { motion } from "motion/react";
import clsx from "clsx";
import { RiSoundModuleFill } from "react-icons/ri";
import ADC from "@/config/app.json";
import { anim } from "@/config/animation";

// ---- shared module selection state ----
let _listeners: (() => void)[] = [];
let _module = 'basics';

export function getSettingsModule() { return _module; }
export function setSettingsModule(m: string) {
    _module = m;
    _listeners.forEach(fn => fn());
}
export function onSettingsModuleChange(fn: () => void) {
    _listeners.push(fn);
    return () => { _listeners = _listeners.filter(l => l !== fn); };
}

export default function Side() {
    const [, refresh] = useState({});
    useEffect(() => onSettingsModuleChange(() => refresh({})), []);
    const selected = getSettingsModule();

    const modules = Object.entries(ADC)
        .map(([key, mod]) => ({
            key,
            label: (mod as any).displayName as string,
            isDev: ((mod as any).description as string || '').includes('(dev)'),
        }))
        .sort((a, b) => (a.isDev === b.isDev ? 0 : a.isDev ? 1 : -1));

    const exitDuration = anim.sideExit + anim.itemEntryDelayBuffer;
    const animDuration = anim.contentDuration;
    const stagger = anim.stagger;

    return (
        <div className="flex flex-col gap-0.5">
            <motion.div
                key="heading"
                initial={{ x: -10, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: exitDuration + 0 * stagger, duration: animDuration }}
                exit={{ opacity: 0, transition: { duration: anim.itemExitDuration } }}
            >
                <p className="ml-2.5 mt-1 mb-2 text-base-content/60 text-xs">
                    <RiSoundModuleFill className="inline mr-1" />
                    模块
                </p>
            </motion.div>
            {modules.map((mod, i) => (
                <motion.div
                    key={mod.key}
                    initial={{ x: -10, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: exitDuration + (i + 1) * stagger, duration: animDuration }}
                    exit={{ opacity: 0, transition: { duration: anim.itemExitDuration } }}
                >
                    <button className={clsx(
                        "flex items-center gap-1 text-base-content justify-content w-full",
                        "duration-150",
                        "py-0.5 text-sm pr-8 rounded-md",
                        "cursor-pointer"
                    )} onClick={() => setSettingsModule(mod.key)}>
                        {selected === mod.key
                            ? <motion.div
                                className="w-1 bg-base-300 h-5 mr-0.5"
                                layoutId="sideNavLine"
                                transition={{ layout: { type: "spring", stiffness: anim.navLineStiffness, damping: anim.navLineDamping, mass: anim.navLineMass } }}
                              />
                            : <div className="w-1 rounded-lg h-5 mr-0.5" />
                        }
                        {mod.label}
                    </button>
                </motion.div>
            ))}
        </div>
    );
}
