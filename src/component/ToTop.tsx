import clsx from "clsx";
import { useEffect, useState } from "react";
import { MdVerticalAlignTop } from "react-icons/md";
import { AnimatePresence, motion } from "motion/react";
import { anim } from "@/config/animation";
import { AC } from "@/config/lib";

export default function ToTop(){
    const threshold = Number(new AC().get("basics.toTopThreshold")) || 200;
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const el = document.getElementById("body-content");
        if (!el) return;

        const handle = () => setVisible(el.scrollTop > threshold);
        el.addEventListener("scroll", handle, { passive: true });
        handle();
        return () => el.removeEventListener("scroll", handle);
    }, [threshold]);

    const scrollToTop = () => {
        document.getElementById("body-content")?.scrollTo({ top: 0, behavior: "smooth" });
    };

    return (
        <AnimatePresence>
            {visible && (
                <motion.div
                    key="to-top"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: anim.contentDuration }}
                    className={ clsx(
                        "fixed z-2 right-6 bottom-8",
                        "rounded-full bg-base-300/50 backdrop-blur-lg p-2.5",
                        "duration-150 hover:shadow-md hover:scale-105 active:scale-95 active:shadow-none cursor-pointer"
                    ) }
                    onClick={scrollToTop}
                >
                    <MdVerticalAlignTop className="size-5 text-base-content" />
                </motion.div>
            )}
        </AnimatePresence>
    );
}