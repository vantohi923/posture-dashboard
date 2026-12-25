// Ziua 2: forma datelor pe care le trimite posture-api (în JSON).
// TypeScript le verifică: dacă scriu greșit un câmp (ex. stats.totalSecond), primesc eroare înainte să rulez.

export type Posture = "drept" | "cocosat" | "aplecat";

// GET /api/stats/daily?date=2026-12-22
export type DailyStats = {
  date: string;                 // "2026-12-22"
  secondsPerPosture: {
    drept: number;
    cocosat: number;
    aplecat: number;
  };
  totalSeconds: number;
  badPosturePercent: number;    // 24.2
};

// GET /api/sessions
export type Session = {
  id: number;
  startedAt: string;            // "2026-12-22T16:50:03.123"
  endedAt: string | null;       // null = sesiunea încă rulează
  ended: boolean;
};

// Ziua 6 — GET /api/sessions/{id}/events: o perioadă petrecută în aceeași postură
export type PostureEvent = {
  id: number;
  posture: Posture;
  startedAt: string;            // "2026-12-22T16:55:00"
  durationSeconds: number;
};

// Ziua 7 — GET / PUT /api/settings
export type Settings = {
  id: number;
  alertAfterSeconds: number;
};
