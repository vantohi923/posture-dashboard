// Ziua 8: butonul care schimbă tema. Nu ține nimic minte: primește tema și funcția prin props.
import type { Theme } from "../utils/theme";

type ThemeToggleProps = {
  theme: Theme;
  onToggle: () => void;
};

function ThemeToggle({ theme, onToggle }: ThemeToggleProps) {
  const nextThemeName = theme === "dark" ? "luminoasă" : "întunecată";

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={onToggle}
      aria-label={"Schimbă pe tema " + nextThemeName}   // textul citit de cititoarele de ecran
    >
      {theme === "dark" ? "☀️ Luminos" : "🌙 Întunecat"}
    </button>
  );
}

export default ThemeToggle;
