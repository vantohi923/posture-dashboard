// Pagina: AȘAZĂ componentele și ține starea pe care o folosesc MAI MULTE componente.
import { useEffect, useState } from "react";
import Header from "./components/Header";
import SessionDetails from "./components/SessionDetails";
import SessionList from "./components/SessionList";
import SettingsForm from "./components/SettingsForm";
import TodayStats from "./components/TodayStats";
import WeeklyChart from "./components/WeeklyChart";
import { loadTheme, saveTheme } from "./utils/theme";
import type { Theme } from "./utils/theme";

const REFRESH_EVERY_MS = 10_000;   // 10 secunde (_ doar ca numărul să fie ușor de citit)

function App() {
  // Ziua 6: ce sesiune e selectată. Stă AICI, nu în SessionList, pentru că o folosesc
  // două componente: lista (ca s-o evidențieze) și detaliile (ca să știe ce să încarce).
  const [selectedSessionId, setSelectedSessionId] = useState<number | null>(null);

  // Ziua 8: reîmprospătare automată. refreshKey crește la fiecare 10 s; componentele îl au
  // în lista de dependențe a lui useEffect, deci cer din nou datele când se schimbă.
  const [refreshKey, setRefreshKey] = useState(0);
  // () => new Date(): funcția rulează doar la prima afișare, nu la fiecare redesenare
  const [lastUpdate, setLastUpdate] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setRefreshKey((previous) => previous + 1);
      setLastUpdate(new Date());
    }, REFRESH_EVERY_MS);

    // CLEANUP: dacă App dispare, opresc cronometrul (altfel ar rula la nesfârșit în fundal)
    return () => clearInterval(timer);
  }, []);

  // Ziua 8: tema. loadTheme citește din localStorage o singură dată, la pornire.
  const [theme, setTheme] = useState<Theme>(loadTheme);

  useEffect(() => {
    // <html data-theme="dark"> -> CSS-ul din index.css schimbă culorile
    document.documentElement.dataset.theme = theme;
    saveTheme(theme);
  }, [theme]);

  function toggleTheme() {
    setTheme(theme === "dark" ? "light" : "dark");
  }

  return (
    <div className="page">
      <Header lastUpdate={lastUpdate} theme={theme} onToggleTheme={toggleTheme} />

      <main className="sections">
        <section className="panel">
          <h2 className="panel__title">Azi</h2>
          <TodayStats refreshKey={refreshKey} />
        </section>

        <section className="panel">
          <h2 className="panel__title">Ultimele 7 zile — % postură greșită</h2>
          <WeeklyChart refreshKey={refreshKey} />
        </section>

        {/* Ziua 6: lista și detaliile, una lângă alta (pe telefon una sub alta) */}
        <div className="split">
          <section className="panel">
            <h2 className="panel__title">Sesiuni</h2>
            <SessionList
              refreshKey={refreshKey}
              selectedId={selectedSessionId}
              onSelect={setSelectedSessionId}
            />
          </section>

          <section className="panel">
            <h2 className="panel__title">Detalii sesiune</h2>
            {/* key = sesiunea aleasă: când se schimbă, React face o componentă NOUĂ,
                deci nu rămân pe ecran detaliile sesiunii de dinainte cât se încarcă cele noi */}
            <SessionDetails key={selectedSessionId} sessionId={selectedSessionId} refreshKey={refreshKey} />
          </section>
        </div>

        <section className="panel">
          <h2 className="panel__title">Setări</h2>
          <SettingsForm />
        </section>
      </main>
    </div>
  );
}

export default App;
