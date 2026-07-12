import { AppProviders, usePage } from "./context";
import { getInternalConfig } from "./config/lib";
import { loadAnimConfig } from "./config/animation";
import Background from "./layout/Background";
import Header from "./layout/Header";
import SidePanel from "./layout/SidePanel";
import { AnimatePresence } from "motion/react";
import { BodyContainer, usePanelContent } from "./context";
import { useState, useEffect } from "react";
import { changePage } from "./pages/lib";

function AppContent() {
  const panelContent = usePanelContent();
  const { pid } = usePage();

  useEffect(() => {
    if (!pid) {
      const firstPage = (getInternalConfig("router.fixedPages") as Array<{pid:string}>)[0].pid;
      changePage(firstPage);
    }
  }, [pid]);

  if (!pid) { return null; }

  return (
    <Background>
      <Header />
      <div className="flex h-full rounded-b-lg">
        <SidePanel>
          <AnimatePresence mode="popLayout">
            { panelContent }
          </AnimatePresence>
        </SidePanel>
        <BodyContainer />
      </div>
      <span className="text-xs text-base-content/75 fixed bottom-1 right-1 z-2 py-0.5 px-2 rounded-md backdrop-blur-lg select-none">{ getInternalConfig("basics.copyRightText") }</span>
    </Background>
  );
}

export default function App() {
  const [ready, setReady] = useState(false);
  useEffect(() => { loadAnimConfig().then(() => setReady(true)); }, []);
  if (!ready) { return null; }
  return (
    <AppProviders>
      <AppContent />
    </AppProviders>
  );
}
