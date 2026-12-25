// Ziua 1: bara de sus.
// Ziua 8: arată ora ultimei reîmprospătări și butonul de temă (datele vin prin props de la App).
import type { Theme } from "../utils/theme";
import { formatTime } from "../utils/format";
import ThemeToggle from "./ThemeToggle";
import "./Header.css";

type HeaderProps = {
  lastUpdate: Date;
  theme: Theme;
  onToggleTheme: () => void;
};

function Header({ lastUpdate, theme, onToggleTheme }: HeaderProps) {
  const seconds = String(lastUpdate.getSeconds()).padStart(2, "0");

  return (
    <header className="header">
      <div>
        <h1 className="header__title">🪑 Posture Dashboard</h1>
        <p className="header__subtitle">Cât ai stat drept și cât cocoșat, din datele trimise de camera ta</p>
      </div>

      <div className="header__right">
        <span className="header__update">
          Actualizat la {formatTime(lastUpdate)}:{seconds} · la fiecare 10 s
        </span>
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </div>
    </header>
  );
}

export default Header;
