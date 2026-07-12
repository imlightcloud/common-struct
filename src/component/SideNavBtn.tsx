import { usePage } from "@/context";
import { changePage } from "@/pages/lib";
import clsx from "clsx";
import { motion } from "motion/react";
import { anim } from "@/config/animation";

export default function SideNavBtn({ to, icon, title }:{ to:string, icon:any, title:any }){
    const { pid } = usePage();
    return (
        <button className={ clsx(
              "flex items-center gap-1 text-base-content justify-content w-full",
              "duration-150",
              "py-0.5 text-sm pr-8 rounded-md",
              "cursor-pointer"
            ) }
            onClick={() => {
                changePage(to, false, false);
            }}>
            { (to === pid)
                ? <motion.div
                    className="w-1 bg-base-300 h-5 mr-0.5"
                    layoutId="sideNavLine"
                    transition={{ layout: { type: "spring", stiffness: anim.navLineStiffness, damping: anim.navLineDamping, mass: anim.navLineMass } }}
                  />
                : <div className="w-1 rounded-lg h-5 mr-0.5" />
            }
            { icon }
            { title }
        </button>
    );
}