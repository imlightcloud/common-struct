import { PanelProvider, usePanelContent } from "./context";
import { getInternalConfig } from "./config/lib";
import Background from "./layout/Background";
import Header from "./layout/Header";
import SidePanel from "./layout/SidePanel";
import { AnimatePresence } from "motion/react";

function AppContent() {
  const panelContent = usePanelContent();
  return (
    <Background>
      <Header pid="home" title="HomePage" lastPid="home"/>
      <div className="flex h-full rounded-b-lg">
        <SidePanel>
          <AnimatePresence mode="wait">
            { panelContent }
          </AnimatePresence>
        </SidePanel>
        <div id="Body">
          { /* Place The Body Content Here */ }
          <span className="text-xs text-base-content/75 fixed bottom-5.5 right-8.5 z-2 py-0.5 px-2 rounded-md backdrop-blur-lg select-none">{ getInternalConfig("basics.copyRightText") }</span>
        </div>
      </div>
    </Background>
  );
}

export default function App() {
  return (
    <PanelProvider>
      <AppContent />
    </PanelProvider>
  );
}