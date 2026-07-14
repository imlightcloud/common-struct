import { createContext, ReactNode, useContext, useState, useRef, useEffect } from 'react';
import { motion, useAnimate, animate as motionAnimate } from 'motion/react';
import { anim } from '@/config/animation';
import ToTop from '@/component/ToTop';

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
let _widthTimeout: ReturnType<typeof setTimeout> | null = null;

export function setPanelContent(content: ReactNode, spring?: boolean | string, exitScale?: boolean, width?: string, immediate?: boolean) {
    _isExiting = true;
    if (_widthTimeout) { clearTimeout(_widthTimeout); _widthTimeout = null; }
    _setPanel(
        <motion.div
            key={++_panelKey}
            {...(spring === true ? {
                initial: { opacity: 0, scale: anim.panelEntryScale },
                animate: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: anim.panelSpringStiffness, damping: anim.panelSpringDamping, delay: anim.sideExit + anim.panelEntryDelayBuffer } },
            } : spring === 'fade' ? {
                initial: { opacity: 0 },
                animate: { opacity: 1, transition: { duration: anim.sideExit, delay: anim.sideExit + anim.panelEntryDelayBuffer } },
            } : {})}
            exit={exitScale === false
                ? { opacity: 0, transition: { duration: anim.sideExit } }
                : { opacity: 0, scale: anim.panelExitScale, transition: { duration: anim.sideExit } }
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
    if (width !== undefined) {
        if (immediate) {
            _setPanelWidth(width);
        } else {
            _widthTimeout = setTimeout(() => {
                _widthTimeout = null;
                _setPanelWidth(width);
            }, anim.sideWidthDelay * 1000);
        }
    }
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
    headerPid: string;
    lastHeaderPid: string;
}

const PageContext = createContext<PageState>({ pid: '', lastPid: '', title: '', headerPid: '', lastHeaderPid: '' });

let _navigate: ((pid: string, title: string, changeHeader?: boolean | string) => void) = () => {};

let _currentPid = '';

export function navigatePage(pid: string, title: string, changeHeader: boolean | string = true) {
    _navigate(pid, title, changeHeader);
    _currentPid = pid;
}

export function getCurrentPid() {
    return _currentPid;
}

export function usePage() {
    return useContext(PageContext);
}

export function PageProvider({ children }: { children: ReactNode }) {
    const [page, setPage] = useState<PageState>({ pid: '', lastPid: '', title: '', headerPid: '', lastHeaderPid: '' });
    _navigate = (pid, title, changeHeader = true) => {
        setPage(prev => {
            const headerChanged = typeof changeHeader === 'string' || changeHeader === true;
            const newHeaderPid = typeof changeHeader === 'string' ? changeHeader : (changeHeader ? pid : prev.headerPid);
            return {
                pid,
                lastPid: prev.pid,
                title,
                headerPid: newHeaderPid,
                lastHeaderPid: headerChanged ? prev.headerPid : prev.lastHeaderPid,
            };
        });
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
            await new Promise(r => setTimeout(r, anim.bodyStartDelay * 1000));
            const els = container.querySelectorAll<HTMLElement>(':scope > *');
            els.forEach(c => { c.style.opacity = '0'; });

            await animateFn(scope.current, { opacity: 1 }, { duration: anim.bodyFade });

            for (let i = 0; i < els.length; i++) {
                motionAnimate(els[i],
                    { y: [anim.bodyY, 0], opacity: [0, 1] },
                    { type: "spring", visualDuration: anim.bodySpringDuration, bounce: anim.bodySpringBounce, delay: i * anim.bodyStagger }
                );
            }
        };
        run();
    }, [bodyContent]);

    return (
        <div id="Body" ref={scope} className="flex-1 min-h-0 px-4">
            <div ref={contentRef} id="body-content" className="h-full overflow-y-auto scrollbar-hide">
                {bodyContent}
                <div className="h-6"></div>
            </div>
            <ToTop />
        </div>
    );
}

// ========== SidePanel Layout Complete Signal ==========

export function awaitSideLayout(): Promise<void> {
    return new Promise(resolve => {
        setTimeout(resolve, (anim.sideExit + anim.sideLayoutBuffer) * 1000);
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
