import { AC } from './lib';

type AnimKeys =
    | 'globalSpeed'
    | 'sideExit'
    | 'contentDelay'
    | 'contentDuration'
    | 'stagger'
    | 'layoutDuration'
    | 'bodyFade'
    | 'bodyY'
    | 'panelSpringStiffness'
    | 'panelSpringDamping'
    | 'panelEntryScale'
    | 'panelExitScale'
    | 'panelEntryDelayBuffer'
    | 'bodySpringDuration'
    | 'bodySpringBounce'
    | 'bodyStagger'
    | 'bodyStartDelay'
    | 'itemExitDuration'
    | 'itemEntryDelayBuffer'
    | 'sideLayoutBuffer'
    | 'sideWidthDelay'
    | 'navLineStiffness'
    | 'navLineDamping'
    | 'navLineMass'
    | 'headerDuration'
    | 'sideEase';

const defaults: Record<AnimKeys, number | string> = {
    globalSpeed: 1,
    sideExit: 0.12,
    contentDelay: 0.12,
    contentDuration: 0.12,
    stagger: 0.06,
    layoutDuration: 0.2,
    bodyFade: 0.15,
    bodyY: 14,
    panelSpringStiffness: 300,
    panelSpringDamping: 25,
    panelEntryScale: 0.8,
    panelExitScale: 0.6,
    panelEntryDelayBuffer: 0.05,
    bodySpringDuration: 0.2,
    bodySpringBounce: 0.3,
    bodyStagger: 0.08,
    bodyStartDelay: 0.02,
    itemExitDuration: 0.1,
    itemEntryDelayBuffer: 0.05,
    sideLayoutBuffer: 0.05,
    sideWidthDelay: 0.08,
    navLineStiffness: 650,
    navLineDamping: 25,
    navLineMass: 0.5,
    headerDuration: 0.1,
    sideEase: 'cubic-bezier(0.16, 1, 0.3, 1)',
};

let values: Record<AnimKeys, number | string> = { ...defaults };

export async function loadAnimConfig() {
    const ac = new AC();
    const keys = Object.keys(defaults) as AnimKeys[];
    for (const key of keys) {
        const v = await ac.get(`animation.${key}`);
        if (v !== undefined && v !== null) {
            const defaultValue = defaults[key];
            if (typeof defaultValue === 'number') {
                const n = parseFloat(String(v));
                if (!isNaN(n)) { values[key] = n; }
            } else {
                values[key] = String(v);
            }
        }
    }
}

const speed = () => Number(values.globalSpeed) || 1;

export const anim = {
    get globalSpeed()           { return speed(); },
    get sideExit()              { return Number(values.sideExit) / speed(); },
    get contentDelay()          { return Number(values.contentDelay) / speed(); },
    get contentDuration()       { return Number(values.contentDuration) / speed(); },
    get stagger()               { return Number(values.stagger) / speed(); },
    get layoutDuration()        { return Number(values.layoutDuration) / speed(); },
    get bodyFade()              { return Number(values.bodyFade) / speed(); },
    get bodyY()                 { return Number(values.bodyY); },
    get panelSpringStiffness()  { return Number(values.panelSpringStiffness); },
    get panelSpringDamping()    { return Number(values.panelSpringDamping); },
    get panelEntryScale()       { return Number(values.panelEntryScale); },
    get panelExitScale()        { return Number(values.panelExitScale); },
    get panelEntryDelayBuffer() { return Number(values.panelEntryDelayBuffer) / speed(); },
    get bodySpringDuration()    { return Number(values.bodySpringDuration) / speed(); },
    get bodySpringBounce()      { return Number(values.bodySpringBounce); },
    get bodyStagger()           { return Number(values.bodyStagger) / speed(); },
    get bodyStartDelay()        { return Number(values.bodyStartDelay) / speed(); },
    get itemExitDuration()      { return Number(values.itemExitDuration) / speed(); },
    get itemEntryDelayBuffer()  { return Number(values.itemEntryDelayBuffer) / speed(); },
    get sideLayoutBuffer()      { return Number(values.sideLayoutBuffer) / speed(); },
    get sideWidthDelay()        { return Number(values.sideWidthDelay) / speed(); },
    get navLineStiffness()      { return Number(values.navLineStiffness); },
    get navLineDamping()        { return Number(values.navLineDamping); },
    get navLineMass()           { return Number(values.navLineMass); },
    get headerDuration()        { return Number(values.headerDuration) / speed(); },
    get sideEase()              { return String(values.sideEase); },
};
