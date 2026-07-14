import clsx from "clsx";
import { ReactNode, useState } from "react";
import { IoIosArrowForward } from "react-icons/io";
import { AnimatePresence, motion } from "motion/react";
import { anim } from "@/config/animation";

export default function HCard({ children, className, head, expand=true }: { children:string | ReactNode, className?:string, head?:string, expand?:boolean }){
    const [expanded, setExpanded] = useState(expand);
    const duration = anim.layoutDuration * 2;

    return(
        <div className={ clsx(
            "shadow-md rounded-lg",
            "border border-base-300 my-4",
            "flex flex-col",
            "overflow-y-hidden"
        ) }>
            <div className={ clsx(
                "rounded-t-lg h-12 px-4",
                "flex items-center justify-between",
                "duration-200 group cursor-pointer",
                !expanded && "rounded-b-lg"
            ) } onClick={ () => {
                setExpanded(!expanded);
            } }>
                <h1 className="font-bold text-base-content/90 duration-150 group-hover:text-base-content">{ head }</h1>
                <IoIosArrowForward className={ clsx(
                    "duration-200",
                    expanded ? "-rotate-90" : "rotate-90",
                    "group-hover:text-primary"
                ) } />
            </div>

            <AnimatePresence initial={false}>
                {expanded && (
                    <motion.div
                        key="hcard-content"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration, ease: [0.85, 0, 0.15, 1] }}
                        className="overflow-y-hidden"
                    >
                        <div className={ clsx("px-4 pb-2.5 flex-1", className) }>
                            { children }
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
