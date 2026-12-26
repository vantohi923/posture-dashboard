// Ziua 7: formularul pentru pragul alertei (după câte secunde de postură greșită apare alerta în app.py).
// Ziua 22: pentru salvare, serverul cere cheia API; utilizatorul o scrie aici, o singură dată.
import { useEffect, useState } from "react";
import { getSettings, updateSettings } from "../api";
import { validateAlertSeconds } from "../utils/validation";
import "./SettingsForm.css";

// Cheia rămâne în browser (localStorage), ca să nu trebuiască scrisă la fiecare salvare
const API_KEY_STORAGE = "posture-api-key";

type Message = {
  type: "success" | "error";
  text: string;
};

function SettingsForm() {
  // INPUT CONTROLAT: textul din câmp stă în state, iar câmpul afișează mereu valoarea din state
  const [value, setValue] = useState("");
  const [savedValue, setSavedValue] = useState<number | null>(null);   // ce e acum pe server
  const [message, setMessage] = useState<Message | null>(null);
  const [saving, setSaving] = useState(false);
  // Valoarea de pornire vine din localStorage (funcția rulează o singură dată, la prima afișare)
  const [apiKey, setApiKey] = useState(() => localStorage.getItem(API_KEY_STORAGE) ?? "");

  // La prima afișare citesc valoarea de pe server și o pun în câmp
  useEffect(() => {
    getSettings()
      .then((settings) => {
        setValue(String(settings.alertAfterSeconds));
        setSavedValue(settings.alertAfterSeconds);
      })
      .catch(() => setMessage({ type: "error", text: "Nu am putut citi setările de pe server." }));
  }, []);

  async function save() {
    // 1. Verific în browser
    const validationError = validateAlertSeconds(value);
    if (validationError !== null) {
      setMessage({ type: "error", text: validationError });
      return;   // nu trimit nimic la server
    }
    if (apiKey.trim() === "") {
      setMessage({ type: "error", text: "Scrie cheia API ca să poți salva." });
      return;
    }

    // 2. Trimit la server
    setSaving(true);
    setMessage(null);
    try {
      const settings = await updateSettings(Number(value), apiKey.trim());
      setSavedValue(settings.alertAfterSeconds);
      localStorage.setItem(API_KEY_STORAGE, apiKey.trim());   // păstrez cheia doar dacă a mers
      setMessage({
        type: "success",
        text: "Salvat. app.py folosește noul prag de la următoarea pornire.",
      });
    } catch (error) {
      // aici ajunge și mesajul trimis de server la 400 (vezi updateSettings din api.ts)
      const text = error instanceof Error ? error.message : "Eroare necunoscută";
      setMessage({ type: "error", text: text });
    } finally {
      setSaving(false);   // finally rulează oricum, și după succes, și după eroare
    }
  }

  return (
    <form
      className="settings"
      // noValidate: opresc verificarea automată a browserului (min/max), ca să rulez validarea MEA,
      // cu mesaje în română, la fel în toate browserele
      noValidate
      onSubmit={(event) => {
        event.preventDefault();   // fără asta, browserul ar reîncărca toată pagina
        save();
      }}
    >
      {/* htmlFor leagă eticheta de câmp: un click pe text pune cursorul în câmp (accesibilitate) */}
      <label className="settings__label" htmlFor="alert-seconds">
        Alertă după (secunde de postură greșită)
      </label>

      <input
        id="alert-seconds"
        className="settings__input"
        type="number"
        min={1}
        max={600}
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />

      {/* Ziua 22. type="password": cheia apare ca puncte, nu se vede pe ecran (de ex. într-un video) */}
      <label className="settings__label" htmlFor="api-key">
        Cheie API (necesară doar pentru salvare)
      </label>
      <div className="settings__row">
        <input
          id="api-key"
          className="settings__input settings__input--key"
          type="password"
          autoComplete="off"
          value={apiKey}
          onChange={(event) => setApiKey(event.target.value)}
        />
        <button className="settings__button" type="submit" disabled={saving}>
          {saving ? "Se salvează..." : "Salvează"}
        </button>
      </div>

      {savedValue !== null ? (
        <p className="settings__hint">Valoarea curentă pe server: {savedValue} s</p>
      ) : null}

      {/* role="status": cititoarele de ecran anunță mesajul când apare */}
      {message !== null ? (
        <p role="status" className={"message " + (message.type === "error" ? "message--error" : "message--success")}>
          {message.text}
        </p>
      ) : null}
    </form>
  );
}

export default SettingsForm;
