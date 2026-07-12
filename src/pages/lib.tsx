import SideNavBtn from "@/component/SideNavBtn";
import { setPanelContent, navigatePage, awaitSideLayout, hideBody, setBodyContent, getCurrentPid } from "@/context";
import { motion } from "motion/react";
import { anim, loadAnimConfig } from "@/config/animation";
import { getInternalConfig, AC } from "@/config/lib";
import { toast } from "sonner";
import { readTextFile } from '@tauri-apps/plugin-fs';
import { BaseDirectory } from '@tauri-apps/plugin-fs';
import IframePage from "@/component/IframePage";

const _externalCache = new Map<string, any>();

async function loadExternalPage(pid: string): Promise<any | null> {
    try {
        const cached = _externalCache.get(pid);
        if (cached) return cached;

        const appName = getInternalConfig('basics.appName');
        const base = `.${appName}/pages/${pid}/`;
        const defPath = base + 'Definition.json';

        const json = await readTextFile(defPath, { baseDir: BaseDirectory.Resource });
        const def = JSON.parse(json);

        const resolve = (p: string) => base + p.replace(/^\.\//, '');

        let body: any = undefined;
        if (def.body) {
            const html = await readTextFile(resolve(def.body), { baseDir: BaseDirectory.Resource });
            body = <IframePage srcDoc={html} />;
        }

        let panelContent: any = undefined;
        if (def.panel?.content) {
            if (typeof def.panel.content === 'string') {
                const html = await readTextFile(resolve(def.panel.content), { baseDir: BaseDirectory.Resource });
                panelContent = <IframePage srcDoc={html} />;
            } else {
                panelContent = def.panel.content;
            }
        }

        const pageDefinition = {
            title: def.title || '',
            panel: {
                mode: def.panel?.mode || 'hide',
                width: def.panel?.width || 'w-0',
                content: panelContent,
                panelScale: def.panel?.panelScale,
            },
            body,
        };

        _externalCache.set(pid, pageDefinition);
        return pageDefinition;
    } catch (e) {
        console.error('[loadExternalPage]', pid, e);
        return null;
    }
}

export async function changePage(pid:string, changeSidePanel:boolean = true, changeHeader:boolean|string = true, currentPid?:string){
    const cur = currentPid ?? getCurrentPid();
    await loadAnimConfig();
    const same = pid === cur;
    let pageDefinition;
    try {
        pageDefinition = (await import(`./${pid}/Definition.tsx`)).default;
    } catch {
        if (!new AC().get("security.allowExternalPages")) {
            toast.warning(getInternalConfig("router.externalPageDeniedToast"));
            return;
        }
        pageDefinition = await loadExternalPage(pid);
        if (!pageDefinition) {
            toast.error(getInternalConfig("router.pageNotFoundToast"));
            return;
        }
    }

    const isInitial = !cur;

    if (!same) {
        navigatePage(pid, pageDefinition.title, changeHeader);
    }

    if (same) {
        setBodyContent(pageDefinition.body);
        return;
    }

    if (!changeSidePanel) {
        // when changeHeader is false, headerPid doesn't change → Header stays as-is
        // but body still gets the normal hide + entrance animation
        await hideBody();
        setBodyContent(pageDefinition.body);
        return;
    }

    let panelContent;
    let spring: boolean | string = false;
    let exitScale: boolean | undefined = undefined;
    let panelWidth = pageDefinition.panel.width;
    switch(pageDefinition.panel.mode){
        case "hide":
            panelContent = <></>;
            panelWidth = "w-0";
            break;

        case "custom":
            panelContent = <div className="py-4 pr-6">{pageDefinition.panel.content}</div>;
            if (pageDefinition.panel.panelScale === false) {
                spring = 'fade';
                exitScale = false;
            } else {
                spring = true;
            }
            break;

        case "list":
            panelContent = <div className="py-4 pr-6">{list_to_component(pageDefinition.panel.content)}</div>;
            exitScale = false;
            break;

        default:
            panelContent = pageDefinition.panel.content;
    }

    if (isInitial) {
        setPanelContent(panelContent, spring, exitScale, panelWidth, true);
        setBodyContent(pageDefinition.body);
        return;
    }

    await hideBody();
    setPanelContent(panelContent, spring, exitScale, panelWidth);
    await awaitSideLayout();
    setBodyContent(pageDefinition.body);
}

function list_to_component(list:any){
    let key = 0;
    const elements: React.ReactNode[] = [];
    const exitDuration = anim.sideExit + anim.itemEntryDelayBuffer;
    const animDuration = anim.contentDuration;
    const stagger = anim.stagger;

    function itemEl(item:any) {
        return (
            <motion.div
                key={key}
                initial={{ x: -10, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: exitDuration + key * stagger, duration: animDuration }}
                exit={{ opacity: 0, transition: { duration: anim.itemExitDuration } }}
            >
                <SideNavBtn to={item.pid} title={item.title} icon={item.icon} />
            </motion.div>
        );
    }

    for (const item of (list.default || [])) {
        elements.push(itemEl(item));
        key++;
    }

    for (const group of (list.custom || [])) {
        elements.push(
            <motion.div
                key={key}
                initial={{ x: -10, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: exitDuration + key * stagger, duration: animDuration }}
                exit={{ opacity: 0, transition: { duration: anim.itemExitDuration } }}
            >
                <p className="ml-2.5 mt-4 mb-1 text-base-content/60 text-xs">{group.column}</p>
            </motion.div>
        );
        key++;

        for (const item of (group.list || [])) {
            elements.push(itemEl(item));
            key++;
        }
    }

    return <div className="flex flex-col">{elements}</div>;
}
