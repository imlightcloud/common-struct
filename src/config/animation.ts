import { AC } from './lib';

type AnimKeys = 'globalSpeed' | 'sideExit' | 'contentDelay' | 'contentDuration' | 'stagger' | 'layoutDuration' | 'bodyFade' | 'bodyY';

const defaults: Record<AnimKeys, number> = {
    globalSpeed: 1,
    sideExit: 0.12,
    contentDelay: 0.12,
    contentDuration: 0.12,
    stagger: 0.06,
    layoutDuration: 0.2,
    bodyFade: 0.15,
    bodyY: 6,
};

let values: Record<AnimKeys, number> = { ...defaults };

export async function loadAnimConfig() {
    const ac = new AC();
    const keys = Object.keys(defaults) as AnimKeys[];
    for (const key of keys) {
        const v = await ac.get(`animation.${key}`);
        if (v !== undefined && v !== null) {
            const n = parseFloat(String(v));
            if (!isNaN(n)) { values[key] = n; }
        }
    }
}

const speed = () => values.globalSpeed || 1;

export const anim = {
    get globalSpeed()    { return speed(); },
    get sideExit()       { return values.sideExit / speed(); },
    get contentDelay()   { return values.contentDelay / speed(); },
    get contentDuration() { return values.contentDuration / speed(); },
    get stagger()        { return values.stagger / speed(); },
    get layoutDuration() { return values.layoutDuration / speed(); },
    get bodyFade()       { return values.bodyFade / speed(); },
    get bodyY()          { return values.bodyY; },
};
