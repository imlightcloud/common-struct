import { createContext, ReactNode, useContext, useState, useRef, useEffect } from 'react';
import { motion, useAnimate, animate as motionAnimate } from 'motion/react';

export const ANIMATION_SPEED = 3.5;

// ========== Panel Exit Signal ==========

let _onPanelExitListeners: Array<() => void> = [];
let _isExiting = false;

export function subscribeToPanelExit(fn: () => void) {
    _onPanelExitListeners.push(fn);
    return () => { _onPanelExitListeners = _onPanelExitListeners.filter(l => l !== fn); };
}

function notifyPanelExit() {
    _onPanelExitListeners.forEach(fn => fn());
}

// ========== Panel (SidePanel) State ==========

let _setPanel: (content: ReactNode) => void = () => {};
let _panelKey = 0;

export function setPanelContent(content: ReactNode, spring?: boolean) {
    _isExiting = true;
    _setPanel(
        <motion.div
            key={++_panelKey}
            {...(spring ? {
                initial: { opacity: 0, scale: 0.8 },
                animate: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 150, damping: 18, delay: 0.08 } },
            } : {})}
            exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.12 } }}
            onAnimationComplete={() => {
                if (_isExiting) {
                    _isExiting = false;
                    notifyPanelExit();
                }
            }}
        >
            {content}
        </motion.div>
    );
}

const PanelContext = createContext<ReactNode>(null as unknown as ReactNode);

export function usePanelContent() {
    return useContext(PanelContext);
}

export function PanelProvider({ children }: { children: ReactNode }) {
    const [panelContent, _setPanelState] = useState<ReactNode>(<></>);
    _setPanel = _setPanelState;
    return (
        <PanelContext.Provider value={panelContent}>
            {children}
        </PanelContext.Provider>
    );
}

// ========== Page State ==========

interface PageState {
    pid: string;
    lastPid: string;
    title: string;
}

const PageContext = createContext<PageState>({ pid: '', lastPid: '', title: '' });

let _navigate: ((pid: string, title: string) => void) = () => {};

export function navigatePage(pid: string, title: string) {
    _navigate(pid, title);
}

export function usePage() {
    return useContext(PageContext);
}

export function PageProvider({ children }: { children: ReactNode }) {
    const [page, setPage] = useState<PageState>({ pid: 'home', lastPid: 'home', title: 'HomePage' });
    _navigate = (pid, title) => {
        setPage(prev => ({ pid, lastPid: prev.pid, title }));
    };
    return (
        <PageContext.Provider value={page}>
            {children}
        </PageContext.Provider>
    );
}

// ========== Body State & Animation ==========

const BodyContext = createContext<ReactNode>(null as unknown as ReactNode);

let _setBody: (content: ReactNode) => void = () => {};
let _bodyAnimateFn: ((el: Element, keyframes: any, options?: any) => any) | null = null;

export function setBodyContent(content: ReactNode) {
    _setBody(content);
}

export function useBodyContent() {
    return useContext(BodyContext);
}

export function BodyProvider({ children }: { children: ReactNode }) {
    const [bodyContent, _setBodyState] = useState<ReactNode>(<></>);
    _setBody = _setBodyState;
    return (
        <BodyContext.Provider value={bodyContent}>
            {children}
        </BodyContext.Provider>
    );
}

export function hideBody() {
    const el = document.getElementById('Body');
    if (el && _bodyAnimateFn) {
        _bodyAnimateFn(el, { opacity: 0 }, { duration: 0.08 });
    }
}

export function BodyContainer() {
    const [scope, animateFn] = useAnimate();
    const bodyContent = useBodyContent();
    const contentRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        _bodyAnimateFn = animateFn;
    }, [animateFn]);

    useEffect(() => {
        if (!scope.current) return;
        const container = contentRef.current;
        if (!container) return;

        const run = async () => {
            await new Promise(r => setTimeout(r, 20));
            const els = container.querySelectorAll<HTMLElement>(':scope > *');
            els.forEach(c => { c.style.opacity = '0'; });

            await animateFn(scope.current, { opacity: 1 }, { duration: 0.15 });

            for (let i = 0; i < els.length; i++) {
                await motionAnimate(els[i],
                    { y: [3, 0], opacity: [0, 1] },
                    { duration: 0.1 }
                );
            }
        };
        run();
    }, [bodyContent]);

    return (
        <div id="Body" ref={scope} className="flex-1 overflow-hidden">
            <div ref={contentRef}>
                {bodyContent}
            </div>
        </div>
    );
}

// ========== SidePanel Layout Complete Signal ==========

let _resolveSideLayout: (() => void) | null = null;

export function awaitSideLayout(): Promise<void> {
    return new Promise(resolve => { _resolveSideLayout = resolve; });
}

export function onSideLayoutComplete() {
    _resolveSideLayout?.();
}

// ========== Combined Provider ==========

export function AppProviders({ children }: { children: ReactNode }) {
    return (
        <PanelProvider>
            <BodyProvider>
                <PageProvider>
                    {children}
                </PageProvider>
            </BodyProvider>
        </PanelProvider>
    );
}
