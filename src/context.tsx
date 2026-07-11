import { createContext, ReactNode, useContext, useState, useRef, useEffect } from 'react';
import { motion, useAnimate, animate as motionAnimate } from 'motion/react';
import { anim } from '@/config/animation';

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
let _setPanelWidth: (width: string) => void = () => {};
let _panelKey = 0;

export function setPanelContent(content: ReactNode, spring?: boolean, exitScale?: boolean, width?: string) {
    _isExiting = true;
    if (width !== undefined) {
        _setPanelWidth(width);
    }
    _setPanel(
        <motion.div
            key={++_panelKey}
            {...(spring ? {
                initial: { opacity: 0, scale: 0.8 },
                animate: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 300, damping: 25, delay: anim.sideExit + 0.05 } },
            } : {})}
            exit={exitScale === false
                ? { opacity: 0, transition: { duration: anim.sideExit } }
                : { opacity: 0, scale: 0.6, transition: { duration: anim.sideExit } }
            }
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

// Panel content context
const PanelContext = createContext<ReactNode>(null as unknown as ReactNode);

export function usePanelContent() {
    return useContext(PanelContext);
}

// Panel width context
const PanelWidthContext = createContext<string>("");

export function usePanelWidth() {
    return useContext(PanelWidthContext);
}

export function PanelProvider({ children }: { children: ReactNode }) {
    const [panelContent, _setPanelState] = useState<ReactNode>(<></>);
    const [panelWidth, _setPanelWidthState] = useState<string>("");
    _setPanel = _setPanelState;
    _setPanelWidth = _setPanelWidthState;
    return (
        <PanelContext.Provider value={panelContent}>
            <PanelWidthContext.Provider value={panelWidth}>
                {children}
            </PanelWidthContext.Provider>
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

let _currentPid = '';

export function navigatePage(pid: string, title: string) {
    _navigate(pid, title);
    _currentPid = pid;
}

export function getCurrentPid() {
    return _currentPid;
}

export function usePage() {
    return useContext(PageContext);
}

export function PageProvider({ children }: { children: ReactNode }) {
    const [page, setPage] = useState<PageState>({ pid: '', lastPid: '', title: '' });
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

export async function hideBody() {
    const el = document.getElementById('Body');
    if (el && _bodyAnimateFn) {
        await _bodyAnimateFn(el, { opacity: 0 }, { duration: anim.contentDelay });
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

            await animateFn(scope.current, { opacity: 1 }, { duration: anim.bodyFade });

            for (let i = 0; i < els.length; i++) {
                motionAnimate(els[i],
                    { y: [anim.bodyY, 0], opacity: [0, 1] },
                    { type: "spring", visualDuration: 0.2, bounce: 0.3, delay: i * 0.08 }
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

export function awaitSideLayout(): Promise<void> {
    return new Promise(resolve => {
        setTimeout(resolve, anim.sideExit * 1000 + 50);
    });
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
