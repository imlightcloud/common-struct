import SideNavBtn from "@/component/SideNavBtn";
import { setPanelContent, navigatePage, awaitSideLayout, hideBody, setBodyContent, getCurrentPid } from "@/context";
import { motion } from "motion/react";
import { anim, loadAnimConfig } from "@/config/animation";

export async function changePage(pid:string, changeSidePanel:boolean = true, currentPid?:string){
    const cur = currentPid ?? getCurrentPid();
    await loadAnimConfig();
    const same = pid === cur;
    const pageDefinition = (await import(`./${pid}/Definition.tsx`)).default;

    if (!same) {
        navigatePage(pid, pageDefinition.title);
    }

    if (same) {
        setBodyContent(pageDefinition.body);
        return;
    }

    if (!changeSidePanel) {
        setBodyContent(pageDefinition.body);
        return;
    }

    let panelContent;
    let spring = false;
    switch(pageDefinition.panel.mode){
        case "hide":
            panelContent = <></>;
            break;

        case "custom":
            panelContent = <div className="px-6 py-4">{pageDefinition.panel.content}</div>;
            spring = true;
            break;

        case "list":
            panelContent = <div className="py-4 pr-6">{list_to_component(pageDefinition.panel.content)}</div>;
            break;

        default:
            panelContent = pageDefinition.panel.content;
    }

    setPanelContent(panelContent, spring);
    hideBody();
    await awaitSideLayout();
    setBodyContent(pageDefinition.body);
}

function list_to_component(list:any){
    let key = 0;
    const elements: React.ReactNode[] = [];
    const stagger = anim.stagger;
    const animDuration = anim.contentDuration;
    const initialDelay = anim.contentDelay;

    function itemEl(item:any) {
        return (
            <motion.div
                key={key}
                initial={{ x: -10, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: initialDelay + key * stagger, duration: animDuration }}
                exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.1 } }}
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
                transition={{ delay: initialDelay + key * stagger, duration: animDuration }}
                exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.1 } }}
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
