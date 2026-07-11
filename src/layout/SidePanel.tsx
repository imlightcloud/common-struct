import clsx from "clsx";
import { motion } from "motion/react";
import { ReactNode } from "react";
import { onSideLayoutComplete } from "@/context";
import { anim } from "@/config/animation";

export default function SidePanel({ children }: { children: string | ReactNode }) {
    return (
        <motion.div
            className={clsx(
                "rounded-bl-lg bg-base-100 overflow-hidden",
                "shadow-[3px_0_8px_-4px_rgba(0,0,0,0.08)]"
            )}
            layout
            transition={{ layout: { duration: anim.layoutDuration, ease:[0.16, 1, 0.3, 1] } }}
            onLayoutAnimationComplete={onSideLayoutComplete}
        >
            {children}
        </motion.div>
    );
}
