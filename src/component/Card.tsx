import clsx from "clsx";
import { ReactNode } from "react";

export default function Card({ children, className }: { children:string | ReactNode, className?:string }){
    return(
        <div className={ clsx(
            className,
            "px-4 py-2.5 shadow-md rounded-lg",
            "border border-base-200 my-4"
        ) }>
            { children }
        </div>
    );
}