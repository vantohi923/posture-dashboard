// Ziua 4: graficul pe ultimele 7 zile, făcut din div-uri și CSS (fără bibliotecă de grafice).
// Înălțimea fiecărei bare = procentul de postură greșită din ziua respectivă.
import { useEffect, useState } from "react";
import { getDailyStats } from "../api";
import type { DailyStats } from "../types";
import { dayLabel, lastDays, toIsoDate } from "../utils/format";
import "./WeeklyChart.css";

type WeeklyChartProps = {
  refreshKey: number;
};

function WeeklyChart({ refreshKey }: WeeklyChartProps) {
  const [week, setWeek] = useState<DailyStats[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // O cerere pentru fiecare zi. Promise.all le trimite pe toate odată
    // și așteaptă până răspund toate 7 (mai rapid decât una după alta).
    const requests = lastDays(7).map((day) => getDailyStats(toIsoDate(day)));
    Promise.all(requests)
      .then((results) => {
        setWeek(results);
        setError(null);
      })
      .catch(() => setError("Nu am putut încărca ultimele 7 zile."));
  }, [refreshKey]);

  if (error !== null) {
    return <p className="message message--error">{error}</p>;
  }
  if (week === null) {
    return <p className="message">Se încarcă graficul...</p>;
  }

  return (
    <div className="chart">
      {week.map((day) => {
        const hasData = day.totalSeconds > 0;
        // new Date("2026-12-22T00:00") = miezul nopții în ora locală (doar ca să aflu ziua săptămânii)
        const label = dayLabel(new Date(day.date + "T00:00"));

        return (
          // key = un identificator unic pentru fiecare element din listă; React îl folosește
          // ca să știe ce s-a schimbat între două redesenări
          <div className="chart__column" key={day.date}>
            <span className="chart__value">{hasData ? day.badPosturePercent + "%" : "—"}</span>
            <div className="chart__track">
              <div
                className={"chart__bar" + (day.badPosturePercent > 30 ? " chart__bar--bad" : "")}
                style={{ height: day.badPosturePercent + "%" }}
                title={day.date}
              />
            </div>
            <span className="chart__label">{label}</span>
          </div>
        );
      })}
    </div>
  );
}

export default WeeklyChart;
