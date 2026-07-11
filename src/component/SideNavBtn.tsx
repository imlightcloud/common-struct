import clsx from "clsx";
import { motion } from "motion/react";

export default function SideNavBtn({ to, currentPid, icon, title }:{ to:string, currentPid:string, icon:any, title:any }){
    return (
        <button className={ clsx(
              "flex items-center gap-1 text-base-content justify-content w-full",
              "duration-150",
              "py-0.5 text-sm px-2 rounded-md"
            ) }>
            { (to === currentPid)?<motion.div className="w-1 rounded-lg bg-base-300 h-5 mr-1" layoutId="sideNavLine"></motion.div>:<div className="w-1 rounded-lg h-5 mr-1"></div> }
            { icon }
            { title }
        </button>
    );
}