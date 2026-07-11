import clsx from "clsx";
import { motion } from "motion/react";
import { ReactNode } from "react";
export default function SidePanel({ children }: { children:string | ReactNode }){
    return (
        <motion.div
            className={clsx(
                "rounded-bl-lg bg-base-100",
                "shadow-[3px_0_8px_-4px_rgba(0,0,0,0.08)]"
            )}
            layout
            transition={{
                duration: 0.15
            }}
        >
            {children}
        </motion.div>
    );
}