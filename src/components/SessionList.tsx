// Ziua 5: lista sesiunilor de lucru (fiecare pornire a lui app.py = o sesiune).
// Ziua 6: un click pe o sesiune o „selectează”. Care e selectată NU ține minte lista,
//         ci părintele (App), pentru că o folosește și SessionDetails -> „lifting state up”.
import { useEffect, useState } from "react";
import { getSessions } from "../api";
import type { Session } from "../types";
import { formatDay, formatDuration, formatTime, parseServerDate } from "../utils/format";
import "./SessionList.css";

type SessionListProps = {
  refreshKey: number;                   // Ziua 8: când crește, reîncarc lista
  selectedId: number | null;            // ce sesiune e selectată acum (vine de la App)
  onSelect: (id: number) => void;       // funcția din App pe care o chem la click
};

// Cât a durat o sesiune; dacă încă rulează, socotesc până acum
function sessionDurationSeconds(session: Session): number {
  const start = parseServerDate(session.startedAt);
  const end = session.endedAt !== null ? parseServerDate(session.endedAt) : new Date();
  return Math.round((end.getTime() - start.getTime()) / 1000);   // getTime() = milisecunde
}

function SessionList({ refreshKey, selectedId, onSelect }: SessionListProps) {
  const [sessions, setSessions] = useState<Session[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getSessions()
      .then((data) => {
        setSessions(data);
        setError(null);
      })
      .catch(() => setError("Nu am putut încărca sesiunile."));
  }, [refreshKey]);   // rulează la prima afișare ȘI de fiecare dată când se schimbă refreshKey

  if (error !== null) {
    return <p className="message message--error">{error}</p>;
  }
  if (sessions === null) {
    return <p className="message">Se încarcă sesiunile...</p>;
  }
  if (sessions.length === 0) {
    return <p className="message">Nicio sesiune încă.</p>;
  }

  return (
    <ul className="session-list">
      {sessions.map((session) => {
        const start = parseServerDate(session.startedAt);
        const isSelected = session.id === selectedId;

        return (
          <li key={session.id}>
            {/* <button> și nu <div>: merge și din tastatură (Tab + Enter) -> accesibilitate */}
            <button
              type="button"
              className={"session-list__item" + (isSelected ? " session-list__item--selected" : "")}
              onClick={() => onSelect(session.id)}
              aria-pressed={isSelected}
            >
              <span className="session-list__id">#{session.id}</span>
              <span>{formatDay(start)}, {formatTime(start)}</span>
              <span className="session-list__duration">{formatDuration(sessionDurationSeconds(session))}</span>
              {session.ended ? null : <span className="session-list__live">în desfășurare</span>}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export default SessionList;
