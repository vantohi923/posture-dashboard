// Ziua 3: funcții mici care transformă datele în text ușor de citit.
// Sunt „funcții pure”: același input dă mereu același rezultat, deci sunt ușor de testat.

// 375 -> "6 min 15 s",  3725 -> "1 h 2 min",  40 -> "40 s",  0 -> "0 s"
export function formatDuration(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return hours + " h " + minutes + " min";
  }
  if (minutes > 0) {
    return seconds > 0 ? minutes + " min " + seconds + " s" : minutes + " min";
  }
  return seconds + " s";
}

// Date -> "2026-12-22" (data LOCALĂ; toISOString() ar folosi ora UTC și ar putea da ziua greșită)
export function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");   // lunile încep de la 0
  const day = String(date.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

// Ultimele n zile, de la cea mai veche la azi. Ex. n = 7 -> [acum 6 zile, ..., ieri, azi]
export function lastDays(n: number): Date[] {
  const days: Date[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const day = new Date();
    day.setDate(day.getDate() - i);
    days.push(day);
  }
  return days;
}

const DAY_NAMES = ["Du", "Lu", "Ma", "Mi", "Jo", "Vi", "Sâ"];   // getDay(): 0 = duminică

// Date -> "Lu", "Ma"...
export function dayLabel(date: Date): string {
  return DAY_NAMES[date.getDay()];
}

// Serverul trimite "2026-12-22T16:50:03.5009697" (fără fus orar = ora locală).
// Păstrez doar "2026-12-22T16:50:03", formatul pe care îl înțeleg sigur toate browserele.
export function parseServerDate(text: string): Date {
  return new Date(text.substring(0, 19));
}

// Date -> "16:50"
export function formatTime(date: Date): string {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return hours + ":" + minutes;
}

// Date -> "azi", "ieri" sau "20.12"
export function formatDay(date: Date): string {
  const today = toIsoDate(new Date());
  const yesterday = toIsoDate(lastDays(2)[0]);
  const value = toIsoDate(date);

  if (value === today) return "azi";
  if (value === yesterday) return "ieri";
  return String(date.getDate()).padStart(2, "0") + "." + String(date.getMonth() + 1).padStart(2, "0");
}
