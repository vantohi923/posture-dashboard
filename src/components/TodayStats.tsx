// Zilele 2–3: cele 3 carduri cu statisticile de azi, luate de la posture-api.
import { useEffect, useState } from "react";
import { getDailyStats } from "../api";
import type { DailyStats } from "../types";
import { formatDuration, toIsoDate } from "../utils/format";
import StatCard from "./StatCard";

type TodayStatsProps = {
  refreshKey: number;   // Ziua 8: când crește, cer din nou datele
};

function TodayStats({ refreshKey }: TodayStatsProps) {
  // STATE = memoria componentei. Când apelez setStats(...), React redesenează componenta.
  const [stats, setStats] = useState<DailyStats | null>(null);   // null = încă nu am datele
  const [error, setError] = useState<string | null>(null);

  // EFFECT = cod care rulează DUPĂ ce componenta apare pe ecran.
  // [refreshKey] = la prima afișare și apoi de fiecare dată când se schimbă refreshKey (Ziua 8).
  // Cu [] ar rula o singură dată; fără nimic, după fiecare redesenare (buclă infinită de cereri).
  useEffect(() => {
    getDailyStats(toIsoDate(new Date()))
      .then((data) => {
        setStats(data);
        setError(null);   // dacă serverul a revenit, șterg eroarea veche
      })
      .catch(() => setError("posture-api nu răspunde. Pornește serverul Java (portul 8080)."));
  }, [refreshKey]);

  // Ziua 3: RANDARE CONDIȚIONATĂ — arăt altceva în funcție de stare
  if (error !== null) {
    return <p className="message message--error">{error}</p>;
  }
  if (stats === null) {
    return <p className="message">Se încarcă statisticile de azi...</p>;
  }
  if (stats.totalSeconds === 0) {
    return <p className="message">Azi nu există încă date. Pornește app.py și stai puțin în fața camerei.</p>;
  }

  const badSeconds = stats.secondsPerPosture.cocosat + stats.secondsPerPosture.aplecat;

  return (
    <div className="card-grid">
      <StatCard title="Drept azi" value={formatDuration(stats.secondsPerPosture.drept)} tone="good" />
      <StatCard title="Cocoșat sau aplecat azi" value={formatDuration(badSeconds)} tone="bad" />
      <StatCard
        title="Postură greșită"
        value={stats.badPosturePercent + " %"}
        tone={stats.badPosturePercent > 30 ? "bad" : "good"}
      />
    </div>
  );
}

export default TodayStats;
