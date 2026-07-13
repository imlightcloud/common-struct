import { AppProviders, usePage } from "./context";
import { AC, getInternalConfig } from "./config/lib";
import { loadAnimConfig } from "./config/animation";
import Background from "./layout/Background";
import Header from "./layout/Header";
import SidePanel from "./layout/SidePanel";
import { AnimatePresence } from "motion/react";
import { BodyContainer, usePanelContent } from "./context";
import { useState, useEffect } from "react";
import { changePage } from "./pages/lib";
import { Toaster } from "sonner";
import { getCurrentWindow } from "@tauri-apps/api/window";

function getInitialTheme(): boolean {
  const saved = localStorage.getItem('themeMode');
  if (saved === 'dark') return true;
  if (saved === 'light') return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function AppContent({ isDark, onToggleTheme }: { isDark: boolean; onToggleTheme: () => void }) {
  const panelContent = usePanelContent();
  const { pid } = usePage();

  useEffect(() => {
    const handler = (e: MessageEvent) => {
      console.log('[bridge] received:', e.data);
      if (e.data?.src !== 'external-page') return;
      switch (e.data?.type) {
        case 'navigate':
          changePage(e.data.pid, true, true);
          break;
        case 'navigateBody':
          changePage(e.data.pid, false, false);
          break;
      }
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, []);

  useEffect(() => {
    if (!pid) {
      const firstPage = (getInternalConfig("router.fixedPages") as Array<{pid:string}>)[0].pid;
      changePage(firstPage);
    }
  }, [pid]);

  if (!pid) { return null; }

  return (
    <Background>
      <Header isDark={isDark} onToggleTheme={onToggleTheme} />
      <div className="flex flex-1 min-h-0 rounded-b-lg">
        <SidePanel>
          <AnimatePresence mode="popLayout">
            { panelContent }
          </AnimatePresence>
        </SidePanel>
        <BodyContainer />
      </div>
      <span className="text-xs text-base-content/75 fixed bottom-1 right-1 z-2 py-0.5 px-2 rounded-md backdrop-blur-lg select-none">{ getInternalConfig("basics.copyRightText") }&nbsp;{ new AC().get("basics.displayFooter") }</span>
    </Background>
  );
}

export default function App() {
  const [ready, setReady] = useState(false);
  const [toastConfig, setToastConfig] = useState({ position: "bottom-left" as any, expand: true, visibleToasts: 1 });
  const [isDark, setIsDark] = useState(getInitialTheme);

  useEffect(() => {
    if (!ready) return;
    const ac = new AC();
    const theme = isDark
      ? ac.get("theme.darkThemeName") ?? 'dim'
      : ac.get("theme.lightThemeName") ?? 'winter';
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    localStorage.setItem('themeMode', isDark ? 'dark' : 'light');
  }, [isDark, ready]);

  useEffect(() => {
    (async () => {
      await AC.init();
      await loadAnimConfig();
      const ac = new AC();
      const position = ac.get("toast.position");
      const expand = ac.get("toast.expand");
      const visibleToasts = ac.get("toast.visibleToasts");
      setToastConfig({
        position: position ?? "bottom-left",
        expand: expand === true || expand === "true",
        visibleToasts: Number(visibleToasts) || 1,
      });
      setReady(true);
    })();
  }, []);

  useEffect(() => {
    if (ready) {
      requestAnimationFrame(() => {
        getCurrentWindow().show();
      });
    }
  }, [ready]);

  if (!ready) { return null; }
  return (
    <AppProviders>
      <AppContent isDark={isDark} onToggleTheme={() => setIsDark(p => !p)} />
      <Toaster position={toastConfig.position} expand={toastConfig.expand} visibleToasts={toastConfig.visibleToasts} richColors theme={isDark ? 'dark' : 'light'} />
    </AppProviders>
  );
}
