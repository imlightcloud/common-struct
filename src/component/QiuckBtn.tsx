import { changePage } from "@/pages/lib";
import clsx from "clsx";
import { ReactNode } from "react";

export default function QuickBtn({ currentPid, to, children }:{ currentPid:string, to:string, children:ReactNode }){
    const selected = (currentPid === to);
    return (
        <button className={clsx(
            "flex gap-1.5 items-center justify-center",
            "py-1 px-6 rounded-full cursor-pointer",
            selected?"bg-base-300 text-base-content":"text-base-content/80",
            "duration-150",
            selected?"":"hover:bg-base-300/80 active:scale-90"
        )}
        onClick={() => {
            changePage(to, true, true, currentPid);
        }}>
            { children }
        </button>
    );
}