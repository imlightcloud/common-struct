import clsx from "clsx";
import { ReactNode } from "react";
import { usePanelWidth } from "@/context";
import { anim } from "@/config/animation";

export default function SidePanel({ children }: { children: string | ReactNode }) {
    const width = usePanelWidth();
    return (
        <div
            className={clsx(
                "rounded-bl-lg bg-base-100 overflow-hidden transition-all",
                "shadow-[3px_0_8px_-4px_rgba(0,0,0,0.08)]",
                width
            )}
            style={{ transitionDuration: `${anim.layoutDuration}s`, transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)' }}
        >
            {children}
        </div>
    );
}
