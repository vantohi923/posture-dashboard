// Ziua 7: verific în browser valoarea din formular, ÎNAINTE s-o trimit la server.
// (Serverul verifică și el — @Min(1) @Max(600) în SettingsRequest.java — pentru că nu ai voie
//  să te bazezi doar pe browser: oricine poate trimite cereri direct, de ex. din Swagger.)

// Întoarce mesajul de eroare, sau null dacă valoarea e bună
export function validateAlertSeconds(text: string): string | null {
  if (text.trim() === "") {
    return "Scrie un număr de secunde.";
  }
  const value = Number(text);
  if (!Number.isInteger(value)) {
    return "Folosește un număr întreg (ex. 3).";
  }
  if (value < 1 || value > 600) {
    return "Alege o valoare între 1 și 600 de secunde.";
  }
  return null;
}
