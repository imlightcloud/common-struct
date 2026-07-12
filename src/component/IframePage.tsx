import clsx from "clsx";

const SCROLL_HIDE_CSS = '<style>html{scrollbar-width:none;-ms-overflow-style:none}html::-webkit-scrollbar{display:none}</style>';

function wrapHtml(srcDoc: string): string {
    if (/<head/i.test(srcDoc)) {
        return srcDoc.replace(/<head([^>]*)>/i, `<head$1>${SCROLL_HIDE_CSS}`);
    }
    if (/<html/i.test(srcDoc)) {
        return srcDoc.replace(/<html([^>]*)>/i, `<html$1><head>${SCROLL_HIDE_CSS}</head>`);
    }
    return `<!DOCTYPE html><html><head><meta charset="UTF-8">${SCROLL_HIDE_CSS}</head><body style="margin:0">${srcDoc}</body></html>`;
}

export default function IframePage({ srcDoc, className }: { srcDoc: string; className?: string }) {
    return (
        <iframe
            srcDoc={wrapHtml(srcDoc)}
            className={clsx("w-full h-full border-none block", className)}
            sandbox="allow-scripts"
        />
    );
}
