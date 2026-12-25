// Ziua 6: perioadele de postură din sesiunea aleasă în listă.
import { useEffect, useState } from "react";
import { getSessionEvents } from "../api";
import type { PostureEvent } from "../types";
import { formatDuration, formatTime, parseServerDate } from "../utils/format";
import "./SessionDetails.css";

type SessionDetailsProps = {
  sessionId: number | null;   // null = încă nu s-a ales nicio sesiune
  refreshKey: number;
};

// Numele afișate pentru fiecare postură
const POSTURE_NAMES = {
  drept: "drept",
  cocosat: "cocoșat",
  aplecat: "aplecat",
};

function SessionDetails({ sessionId, refreshKey }: SessionDetailsProps) {
  const [events, setEvents] = useState<PostureEvent[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (sessionId === null) {
      return;   // nimic de încărcat
    }

    // Dacă dai click rapid pe altă sesiune, răspunsul vechi poate veni DUPĂ cel nou.
    // „ignore” îmi spune să nu-l mai folosesc. Funcția din return („cleanup”) rulează
    // înainte de efectul următor, adică exact când s-a schimbat sesiunea.
    let ignore = false;

    getSessionEvents(sessionId)
      .then((data) => {
        if (!ignore) {
          setEvents(data);
          setError(null);
        }
      })
      .catch(() => {
        if (!ignore) {
          setError("Nu am putut încărca detaliile sesiunii.");
        }
      });

    return () => {
      ignore = true;
    };
  }, [sessionId, refreshKey]);   // rulează din nou când alegi altă sesiune sau la reîmprospătare

  if (sessionId === null) {
    return <p className="message">Alege o sesiune din listă ca să vezi detaliile ei.</p>;
  }
  if (error !== null) {
    return <p className="message message--error">{error}</p>;
  }
  if (events === null) {
    return <p className="message">Se încarcă...</p>;
  }
  if (events.length === 0) {
    return <p className="message">Sesiunea #{sessionId} nu are încă perioade înregistrate.</p>;
  }

  // Totalul secundelor din sesiune, adunat cu un for obișnuit
  let totalSeconds = 0;
  for (const event of events) {
    totalSeconds += event.durationSeconds;
  }

  return (
    <div>
      <p className="details__summary">
        Sesiunea #{sessionId}: {events.length} perioade, {formatDuration(totalSeconds)} în total
      </p>
      <ul className="details__list">
        {events.map((event) => (
          <li className="details__row" key={event.id}>
            <span className="details__time">{formatTime(parseServerDate(event.startedAt))}</span>
            {/* clasa depinde de postură -> culoarea etichetei */}
            <span className={"posture-badge posture-badge--" + event.posture}>
              {POSTURE_NAMES[event.posture]}
            </span>
            <span className="details__duration">{formatDuration(event.durationSeconds)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default SessionDetails;
