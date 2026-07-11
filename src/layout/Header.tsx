import { AC, getInternalConfig } from "@/config/lib";
import { getCurrentWindow } from "@tauri-apps/api/window";
import clsx from "clsx";
import { useEffect, useState } from "react";
import { FiMinus } from "react-icons/fi";
import { IoChevronBackOutline, IoClose, IoRefresh } from "react-icons/io5";
import { AnimatePresence, motion } from "motion/react";
import QuickBtn from "@/component/QiuckBtn";
import { usePage } from "@/context";
import { changePage } from "@/pages/lib";
import { anim } from "@/config/animation";
const SHOW_DEBUG = false;

export default function Header(){
    const { pid, title, lastPid } = usePage();
    const currentWindow = getCurrentWindow();
    const [testFixed, setTestFixed] = useState(false);
    const [modelText, setModelText] = useState({
        refreshTitle: "确认刷新？",
        refreshDescription: "点击确认按钮将刷新当前页面。",
        refreshCancel: "取消",
        refreshConfirm: "确认",
        closeTitle: "确认关闭？",
        closeDescription: "点击确认按钮将关闭当前窗口。",
        closeCancel: "取消",
        closeConfirm: "确认",
    });

    useEffect(() => {
        (async () => {
            const ac = new AC();
            const keys = [
                "refreshTitle", "refreshDescription", "refreshCancel", "refreshConfirm",
                "closeTitle", "closeDescription", "closeCancel", "closeConfirm",
            ];
            const result: Record<string, string> = {};
            for (const k of keys) {
                result[k] = (await ac.get(`modelText.${k}`)) ?? modelText[k as keyof typeof modelText];
            }
            setModelText(result as typeof modelText);
        })();
    }, []);

    let headerContent;
    const realFixed = (getInternalConfig("router.fixedPages") as Array<{pid:string}>).some(p => p.pid === pid);
    const displayedAsFixed = testFixed ? !realFixed : realFixed;
    if(displayedAsFixed){ //默认页面
        headerContent = <motion.div data-tauri-drag-region className="flex-1 select-none flex items-center"
                            initial={{
                                opacity: 0,
                                x: 10
                            }}
                            animate={{
                                opacity: 1,
                                x: 0
                            }}
                            exit={{
                                opacity: 0,
                                x: -20
                            }}
                            transition={{
                                duration: anim.headerDuration
                            }}
                            key="DefaultHeader"
                        >
                            <h1 className="text-base-content text-lg ml-2" data-tauri-drag-region>{ getInternalConfig("basics.displayName") }</h1>
                            <div className="flex items-center justify-center flex-1 gap-1" data-tauri-drag-region>
                                { getInternalConfig("router.fixedPages").slice(0,getInternalConfig("router.fixedPagesNumber")).map((item:any, key:any) => (
                                    <QuickBtn to={ item.pid } currentPid={ pid } key={ key }>
                                        { item.icon }{ item.title }
                                    </QuickBtn>
                                )) }
                            </div>
                        </motion.div>;
    }else{
        headerContent = <motion.div data-tauri-drag-region className="flex-1 flex items-center gap-2 overflow-hidden select-none"
                            initial={{
                                opacity: 0,
                                x: 10
                            }}
                            animate={{
                                opacity: 1,
                                x: 0
                            }}
                            exit={{
                                opacity: 0,
                                x: -20
                            }}
                            transition={{
                                duration: anim.headerDuration
                            }}
                            key="TitleHeader"
                        >
                            <button className={clsx(
                                "flex items-center justify-center p-1",
                                "aspect-square rounded-full cursor-pointer",
                                "duration-150 hover:bg-base-300 active:scale-90"
                            )}                             onClick={() => {
                                changePage(lastPid, true, pid);
                            }}>
                                <IoChevronBackOutline className="size-4 text-base-content" />
                            </button>
                            <h1 data-tauri-drag-region className="text-lg text-base-content">{ title }</h1>
                        </motion.div>;
    }
    return (
        <div id="header" data-tauri-drag-region className={clsx(
            "h-14 rounded-t-lg",
            "bg-base-200 text-base-content",
            "px-4 flex items-center"
        )}>
            
            <AnimatePresence mode="wait" initial={false}>
                { headerContent }
            </AnimatePresence>

            <div data-tauri-drag-region className="flex items-center"> { /* Operation Button Group */ }
                <button className={clsx(
                    "flex items-center justify-center p-1",
                    "aspect-square rounded-full cursor-pointer",
                    "duration-150 hover:bg-base-300 active:scale-90"
                )} onClick={ handleRefresh }>
                    <IoRefresh className="size-5 text-base-content" />
                </button>

                <button className={clsx(
                    "flex items-center justify-center p-1",
                    "aspect-square rounded-full cursor-pointer",
                    "duration-150 hover:bg-base-300 active:scale-90"
                )} onClick={() => {
                    currentWindow.minimize();
                }}>
                    <FiMinus className="size-5 text-base-content" />
                </button>

                <button className={clsx(
                    "flex items-center justify-center p-1",
                    "aspect-square rounded-full cursor-pointer",
                    "duration-150 hover:bg-base-300 active:scale-90"
                )} onClick={ handleClose }>
                    <IoClose className="size-5 text-base-content" />
                </button>
            </div>
            <dialog id="sure_to_refresh" className="modal">
                <div className="modal-box">
                    <h3 className="font-bold text-lg">{ modelText.refreshTitle }</h3>
                    <p className="py-4">{ modelText.refreshDescription }</p>
                    <div className="modal-action">
                    <form method="dialog" className="flex gap-2">
                        <button className="btn">{ modelText.refreshCancel }</button>
                        <button className="btn btn-warning text-warning-content" onClick={() => {
                            location.reload();
                        }}>{ modelText.refreshConfirm }</button>
                    </form>
                    </div>
                </div>
            </dialog>
            <dialog id="sure_to_close" className="modal">
                <div className="modal-box">
                    <h3 className="font-bold text-lg">{ modelText.closeTitle }</h3>
                    <p className="py-4">{ modelText.closeDescription }</p>
                    <div className="modal-action">
                    <form method="dialog" className="flex gap-2">
                        <button className="btn">{ modelText.closeCancel }</button>
                        <button className="btn btn-error text-error-content" onClick={() => {
                            currentWindow.close();
                        }}>{ modelText.closeConfirm }</button>
                    </form>
                    </div>
                </div>
            </dialog>
            {SHOW_DEBUG && <button className="btn btn-xs btn-outline text-base-content" onClick={() => {
                setTestFixed(v => !v);
            }}>
                {displayedAsFixed ? "测试：固定页" : "测试：普通页"}
            </button>}
        </div>
    );

    async function handleRefresh(){
        if(await new AC().get("basics.askSureToRefresh")){
            const dialog = document.getElementById('sure_to_refresh');
            if (dialog && dialog instanceof HTMLDialogElement) {
                dialog.showModal();
            } else {
                location.reload();
            }
        }else{
            location.reload();
        }
    }

    async function handleClose(){
        if(await new AC().get("basics.askSureToClose")){
            const dialog = document.getElementById('sure_to_close');
            if (dialog && dialog instanceof HTMLDialogElement) {
                dialog.showModal();
            } else {
                currentWindow.close();
            }
        }else{
            currentWindow.close();
        }
    }
}
