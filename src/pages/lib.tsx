import SideNavBtn from "@/component/SideNavBtn";
import { setPanelContent } from "@/context";
import { motion } from "motion/react";

export async function changePage(pid:string, currentPid:string){
    if(pid === currentPid){
        return;
    }
    const pageDefinition = (await import(`./${pid}/Definition.tsx`)).default;
    // console.log(pageDefinition.title); 确认：可以获取到

    let panelContent;
    switch(pageDefinition.panel.mode){
        case "hide":
            panelContent = <></>;
            break;
        
        case "custom":
            panelContent = pageDefinition.panel.content;
            break;

        case "list":
            panelContent = list_to_component(pageDefinition.panel.content, currentPid);
            break;

        default:
            panelContent = pageDefinition.panel.content;
    }

    setPanelContent(panelContent);

}
function list_to_component(list:any, currentPid:string){
    let key = 0;
    const elements: React.ReactNode[] = [];
    const stagger = 0.06;

    for (const item of (list.default || [])) {
        elements.push(
            <motion.div
                key={key}
                initial={{ x: -10, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.15 + key * stagger }}
                exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.15 } }}
            >
                <SideNavBtn to={item.pid} title={item.title} icon={item.icon} currentPid={currentPid} />
            </motion.div>
        );
        key++;
    }

    for (const group of (list.custom || [])) {
        elements.push(
            <motion.div
                key={key}
                initial={{ x: -10, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.15 + key * stagger }}
                exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.15 } }}
            >
                <p className="ml-5 mt-4 mb-1 text-base-content/60 text-xs">{group.column}</p>
            </motion.div>
        );
        key++;

        for (const item of (group.list || [])) {
            elements.push(
                <motion.div
                    key={key}
                    initial={{ x: -10, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.15 + key * stagger }}
                    exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.15 } }}
                >
                    <SideNavBtn to={item.pid} title={item.title} icon={item.icon} currentPid={currentPid} />
                </motion.div>
            );
            key++;
        }
    }

    return <div className="flex flex-col">{elements}</div>;
}