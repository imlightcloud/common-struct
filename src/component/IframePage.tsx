import clsx from "clsx";

const INJECT = [
    '<style>html{scrollbar-width:none;-ms-overflow-style:none}html::-webkit-scrollbar{display:none}</style>',
    '<script>(function(){',
        'var d=window.parent.document.documentElement.getAttribute("data-theme");',
        'window.__api={',
            'isDark:d==="dim",',
            'navigate:function(p){window.parent.postMessage({src:"external-page",type:"navigate",pid:p},"*")},',
            'navigateBody:function(p){window.parent.postMessage({src:"external-page",type:"navigateBody",pid:p},"*")}',
        '}',
    '})()</script>',
].join('');

function wrapHtml(srcDoc: string): string {
    if (/<head/i.test(srcDoc)) {
        return srcDoc.replace(/<head([^>]*)>/i, `<head$1>${INJECT}`);
    }
    if (/<html/i.test(srcDoc)) {
        return srcDoc.replace(/<html([^>]*)>/i, `<html$1><head>${INJECT}</head>`);
    }
    return `<!DOCTYPE html><html><head><meta charset="UTF-8">${INJECT}</head><body style="margin:0">${srcDoc}</body></html>`;
}

export default function IframePage({ srcDoc, className }: { srcDoc: string; className?: string }) {
    return (
        <iframe
            srcDoc={wrapHtml(srcDoc)}
            className={clsx("w-full h-full border-none block", className)}
            sandbox="allow-scripts allow-same-origin"
        />
    );
}
