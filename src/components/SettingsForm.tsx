// Ziua 7: formularul pentru pragul alertei (după câte secunde de postură greșită apare alerta în app.py).
import { useEffect, useState } from "react";
import { getSettings, updateSettings } from "../api";
import { validateAlertSeconds } from "../utils/validation";
import "./SettingsForm.css";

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

    // 2. Trimit la server
    setSaving(true);
    setMessage(null);
    try {
      const settings = await updateSettings(Number(value));
      setSavedValue(settings.alertAfterSeconds);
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

      <div className="settings__row">
        <input
          id="alert-seconds"
          className="settings__input"
          type="number"
          min={1}
          max={600}
          value={value}
          onChange={(event) => setValue(event.target.value)}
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
