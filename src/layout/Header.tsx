import { AC, getInternalConfig } from "@/config/lib";
import { getCurrentWindow } from "@tauri-apps/api/window";
import clsx from "clsx";
import { useEffect, useState } from "react";
import { FiMinus } from "react-icons/fi";
import { IoChevronBackOutline, IoClose } from "react-icons/io5";
import { AnimatePresence, motion } from "motion/react";
import QuickBtn from "@/component/QiuckBtn";
import { usePage } from "@/context";
import { changePage } from "@/pages/lib";
import { anim } from "@/config/animation";
import { TbReload } from "react-icons/tb";
const SHOW_DEBUG = false;

function getInitialTheme(): boolean {
    const saved = localStorage.getItem('theme');
    if (saved) return saved === 'dim';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export default function Header(){
    const { pid, title, lastPid, headerPid, lastHeaderPid } = usePage();
    const currentWindow = getCurrentWindow();
    const [testFixed, setTestFixed] = useState(false);
    const [isDark, setIsDark] = useState(getInitialTheme);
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
                result[k] = ac.get(`modelText.${k}`) ?? modelText[k as keyof typeof modelText];
            }
            setModelText(result as typeof modelText);
        })();
    }, []);

    useEffect(() => {
        const theme = isDark ? 'dim' : 'winter';
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    }, [isDark]);

    let headerContent;
    const realFixed = (getInternalConfig("router.fixedPages") as Array<{pid:string}>).some(p => p.pid === headerPid);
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
                            <h1 className="text-base-content text-lg ml-2" data-tauri-drag-region>{ new AC().get("basics.displayAppName") }</h1>
                            <div className="flex items-center justify-center flex-1 gap-1" data-tauri-drag-region>
                                { getInternalConfig("router.fixedPages").slice(0,getInternalConfig("router.fixedPagesNumber")).map((item:any, key:any) => (
                                    <QuickBtn to={ item.pid } currentPid={ headerPid } key={ key }>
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
                                changePage(lastPid, true, lastHeaderPid, pid);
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
                <label className="swap swap-rotate mr-3">
                    <input type="checkbox" checked={isDark} onChange={() => setIsDark(p => !p)} />
                    <svg
                        className="swap-off h-5 w-5 fill-current"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24">
                        <path
                        d="M5.64,17l-.71.71a1,1,0,0,0,0,1.41,1,1,0,0,0,1.41,0l.71-.71A1,1,0,0,0,5.64,17ZM5,12a1,1,0,0,0-1-1H3a1,1,0,0,0,0,2H4A1,1,0,0,0,5,12Zm7-7a1,1,0,0,0,1-1V3a1,1,0,0,0-2,0V4A1,1,0,0,0,12,5ZM5.64,7.05a1,1,0,0,0,.7.29,1,1,0,0,0,.71-.29,1,1,0,0,0,0-1.41l-.71-.71A1,1,0,0,0,4.93,6.34Zm12,.29a1,1,0,0,0,.7-.29l.71-.71a1,1,0,1,0-1.41-1.41L17,5.64a1,1,0,0,0,0,1.41A1,1,0,0,0,17.66,7.34ZM21,11H20a1,1,0,0,0,0,2h1a1,1,0,0,0,0-2Zm-9,8a1,1,0,0,0-1,1v1a1,1,0,0,0,2,0V20A1,1,0,0,0,12,19ZM18.36,17A1,1,0,0,0,17,18.36l.71.71a1,1,0,0,0,1.41,0,1,1,0,0,0,0-1.41ZM12,6.5A5.5,5.5,0,1,0,17.5,12,5.51,5.51,0,0,0,12,6.5Zm0,9A3.5,3.5,0,1,1,15.5,12,3.5,3.5,0,0,1,12,15.5Z" />
                    </svg>
                    <svg
                        className="swap-on h-5 w-5 fill-current"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24">
                        <path
                        d="M21.64,13a1,1,0,0,0-1.05-.14,8.05,8.05,0,0,1-3.37.73A8.15,8.15,0,0,1,9.08,5.49a8.59,8.59,0,0,1,.25-2A1,1,0,0,0,8,2.36,10.14,10.14,0,1,0,22,14.05,1,1,0,0,0,21.64,13Zm-9.5,6.69A8.14,8.14,0,0,1,7.08,5.22v.27A10.15,10.15,0,0,0,17.22,15.63a9.79,9.79,0,0,0,2.1-.22A8.11,8.11,0,0,1,12.14,19.73Z" />
                    </svg>
                </label>

                <button className={clsx(
                    "flex items-center justify-center p-1",
                    "aspect-square rounded-full cursor-pointer",
                    "duration-150 hover:bg-base-300 active:scale-90"
                )} onClick={ handleRefresh }>
                    <TbReload className="size-5 text-base-content" />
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

    function handleRefresh(){
        if(new AC().get("basics.askSureToRefresh")){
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

    function handleClose(){
        if(new AC().get("basics.askSureToClose")){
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
