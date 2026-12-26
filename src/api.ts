// Ziua 2: TOATE cererile către posture-api stau aici, într-un singur loc.
// Componentele doar cheamă funcțiile de mai jos; nu știu nimic despre adrese sau fetch.
import type { DailyStats, PostureEvent, Session, Settings } from "./types";

// Adresa serverului Java. Se poate schimba din fișierul .env (VITE_API_URL=...), util pe AWS.
const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080";

// Funcție ajutătoare: face cererea GET și întoarce JSON-ul (sau aruncă o eroare)
async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(API_URL + path);   // await = „așteaptă răspunsul”
  if (!response.ok) {
    // ok e true doar pentru coduri 200-299; pentru 404, 500... aruncăm o eroare
    throw new Error("Serverul a raspuns cu " + response.status);
  }
  return response.json();
}

// Statisticile unei zile; date = "2026-12-22"
export function getDailyStats(date: string): Promise<DailyStats> {
  return getJson<DailyStats>("/api/stats/daily?date=" + date);
}

// Toate sesiunile, cele mai noi primele
export function getSessions(): Promise<Session[]> {
  return getJson<Session[]>("/api/sessions");
}

// Ziua 6: perioadele de postură dintr-o sesiune
export function getSessionEvents(sessionId: number): Promise<PostureEvent[]> {
  return getJson<PostureEvent[]>("/api/sessions/" + sessionId + "/events");
}

// Ziua 7: setările (pragul alertei)
export function getSettings(): Promise<Settings> {
  return getJson<Settings>("/api/settings");
}

// Ziua 7: prima cerere care TRIMITE date: PUT cu un corp JSON
// Ziua 22: serverul cere cheia API la orice scriere. Cheia NU stă în cod (tot JS-ul din browser
// poate fi citit de oricine), ci o scrie utilizatorul în formular.
export async function updateSettings(alertAfterSeconds: number, apiKey: string): Promise<Settings> {
  const response = await fetch(API_URL + "/api/settings", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",     // îi spun serverului că trimit JSON
      "X-API-Key": apiKey,                    // cheia, verificată de ApiKeyFilter din Java
    },
    body: JSON.stringify({ alertAfterSeconds }),           // obiect -> text JSON: {"alertAfterSeconds":5}
  });

  if (response.status === 401) {
    throw new Error("Cheia API e greșită sau lipsește.");
  }
  if (!response.ok) {
    // La 400, posture-api trimite { "error": "mesaj" } (vezi GlobalExceptionHandler din Java).
    // Dacă răspunsul nu e JSON, .catch(() => null) evită o a doua eroare.
    const body = await response.json().catch(() => null);
    throw new Error(body?.error ?? "Serverul a raspuns cu " + response.status);
  }
  return response.json();
}
