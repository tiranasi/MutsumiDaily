import { useCallback, useEffect, useMemo, useState } from "react";
import { getDocument, getDocuments, getPicoclawCore, getPicoclawStatus } from "./api/picoclaw";
import { getSettings, saveSettings } from "./api/settings";
import { getSystem } from "./api/system";
import { getWeather, setWeatherLocation } from "./api/weather";
import BottomLogBar from "./components/layout/BottomLogBar";
import RightPanel from "./components/layout/RightPanel";
import SideNav from "./components/layout/SideNav";
import TopBar from "./components/layout/TopBar";
import Dashboard from "./pages/Dashboard";
import Docs from "./pages/Docs";
import Picoclaw from "./pages/Picoclaw";
import Settings from "./pages/Settings";
import System from "./pages/System";
import Weather from "./pages/Weather";

const routes = new Set(["dashboard", "system", "weather", "picoclaw", "docs", "settings"]);

export default function App() {
  const [active, setActive] = useState(routeFromHash());
  const [system, setSystem] = useState(null);
  const [weather, setWeather] = useState(null);
  const [picoclaw, setPicoclaw] = useState(null);
  const [core, setCore] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [activeDocId, setActiveDocId] = useState("picoclaw_core");
  const [settings, setSettings] = useState(null);
  const [samples, setSamples] = useState([]);

  const navigate = useCallback((page) => {
    const next = routes.has(page) ? page : "dashboard";
    window.location.hash = next === "dashboard" ? "" : next;
    setActive(next);
  }, []);

  const refreshSystem = useCallback(async () => {
    if (document.hidden) return;
    const data = await getSystem();
    setSystem(data);
    setSamples((current) => [
      ...current.slice(-79),
      {
        cpu: data.cpu?.percent ?? 0,
        memory: data.memory?.percent ?? 0,
        gpu: data.gpu?.percent ?? 0,
        temp: data.temperature?.cpu ?? data.temperature?.gpu ?? 0,
      },
    ]);
  }, []);

  const refreshPicoclaw = useCallback(async () => {
    if (document.hidden) return;
    const [status, list] = await Promise.allSettled([getPicoclawStatus(), getDocuments()]);
    if (status.status === "fulfilled") setPicoclaw(status.value);
    if (list.status === "fulfilled") setDocuments(list.value.documents || []);
  }, []);

  const refreshCurrentDocument = useCallback(async () => {
    try {
      setCore(activeDocId === "picoclaw_core" ? await getPicoclawCore() : await getDocument(activeDocId));
    } catch (error) {
      setCore(error.data || { id: activeDocId, exists: false, error: error.message });
    }
  }, [activeDocId]);

  const openDocument = useCallback(async (docId) => {
    setActiveDocId(docId);
    try {
      setCore(await getDocument(docId));
    } catch (error) {
      setCore(error.data || { id: docId, exists: false, error: error.message });
    }
  }, []);

  const refreshWeather = useCallback(async () => {
    if (document.hidden) return;
    try {
      setWeather(await getWeather());
    } catch (error) {
      setWeather(error.data || { error: error.message });
    }
  }, []);

  const refreshSettings = useCallback(async () => {
    setSettings(await getSettings());
  }, []);

  useEffect(() => {
    const onHash = () => setActive(routeFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    refreshSystem().catch(() => {});
    refreshWeather().catch(() => {});
    refreshPicoclaw().catch(() => {});
    refreshSettings().catch(() => {});
    const onVisible = () => {
      if (!document.hidden) {
        refreshSystem().catch(() => {});
        refreshWeather().catch(() => {});
        refreshPicoclaw().catch(() => {});
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    const systemTimer = window.setInterval(() => refreshSystem().catch(() => {}), settings?.system_refresh_interval || 2000);
    const weatherTimer = window.setInterval(() => refreshWeather().catch(() => {}), settings?.weather_refresh_interval || 1800000);
    const picoclawTimer = window.setInterval(() => refreshPicoclaw().catch(() => {}), 10000);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.clearInterval(systemTimer);
      window.clearInterval(weatherTimer);
      window.clearInterval(picoclawTimer);
    };
  }, [refreshPicoclaw, refreshSettings, refreshSystem, refreshWeather, settings?.system_refresh_interval, settings?.weather_refresh_interval]);

  useEffect(() => {
    refreshCurrentDocument().catch(() => {});
  }, [refreshCurrentDocument]);

  const content = useMemo(() => {
    if (active === "system") return <System system={system} samples={samples} onRefresh={refreshSystem} />;
    if (active === "weather") return <Weather weather={weather} onSaveLocation={async (payload) => { await setWeatherLocation(payload); await refreshWeather(); await refreshSettings(); }} />;
    if (active === "picoclaw") return <Picoclaw picoclaw={picoclaw} core={core} onRefresh={refreshPicoclaw} onOpenDocs={() => navigate("docs")} />;
    if (active === "docs") return <Docs core={core} documents={documents} activeDocId={activeDocId} onSelectDoc={openDocument} onRefresh={refreshCurrentDocument} />;
    if (active === "settings") return <Settings settings={settings} onSave={async (payload) => { setSettings(await saveSettings(payload)); await refreshWeather(); await refreshPicoclaw(); }} />;
    return <Dashboard system={system} weather={weather} picoclaw={picoclaw} core={core} samples={samples} onNavigate={navigate} />;
  }, [active, activeDocId, core, documents, navigate, openDocument, picoclaw, refreshPicoclaw, refreshSettings, refreshSystem, refreshWeather, samples, settings, system, weather]);

  return (
    <div className={`app-shell ${active === "dashboard" ? "dashboard-mode" : ""}`}>
      <TopBar activePage={active} system={system} />
      <div className="workspace">
        <SideNav active={active} onChange={navigate} />
        <main className="main-panel">{content}</main>
        <RightPanel weather={weather} picoclaw={picoclaw} core={core} system={system} onNavigate={navigate} />
      </div>
      <BottomLogBar system={system} weather={weather} picoclaw={picoclaw} />
    </div>
  );
}

function routeFromHash() {
  const value = window.location.hash.replace("#", "");
  return routes.has(value) ? value : "dashboard";
}
