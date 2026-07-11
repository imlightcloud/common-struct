import { createContext, ReactNode, useContext, useState } from 'react';
import { motion } from 'motion/react';

let _setPanelContent: (content: ReactNode) => void = () => {};
let _key = 0;

export function setPanelContent(content: ReactNode) {
    _setPanelContent(
        <motion.div
            key={++_key}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1, transition: { type: "spring", stiffness: 300, damping: 10 } }}
            exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.15 } }}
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
    const [panelContent, _setPanel] = useState<ReactNode>(<></>);
    _setPanelContent = _setPanel;
    return (
        <PanelContext.Provider value={panelContent}>
            {children}
        </PanelContext.Provider>
    );
}
