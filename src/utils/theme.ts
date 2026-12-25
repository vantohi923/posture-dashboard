// Ziua 8: tema (luminoasă / întunecată), ținută minte în browser cu localStorage.
// localStorage = un mic „sertar” al browserului: păstrează texte și după refresh sau închiderea tab-ului.

export type Theme = "light" | "dark";

const STORAGE_KEY = "posture-dashboard-theme";

export function loadTheme(): Theme {
  // try/catch: în unele situații (mod privat, setări stricte) localStorage aruncă o eroare
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") {
      return saved;
    }
  } catch {
    // nu pot citi -> merg mai departe cu tema sistemului
  }
  // Nimic salvat: folosesc tema sistemului de operare (Windows: Settings -> Colors)
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function saveTheme(theme: Theme): void {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // nu pot salva: tema merge oricum până la refresh
  }
}
