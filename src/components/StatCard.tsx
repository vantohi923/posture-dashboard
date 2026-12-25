// Ziua 1: un card refolosibil. Primește datele prin PROPS, de la componenta părinte.
// Exemplu: <StatCard title="Drept azi" value="6 min 15 s" tone="good" />
import "./StatCard.css";

type StatCardProps = {
  title: string;
  value: string;
  tone?: "good" | "bad" | "neutral";   // ? = opțional; dacă lipsește, e "neutral"
};

function StatCard({ title, value, tone = "neutral" }: StatCardProps) {
  // Clasa CSS depinde de tone: "stat-card stat-card--good" etc.
  return (
    <div className={"stat-card stat-card--" + tone}>
      <p className="stat-card__title">{title}</p>
      <p className="stat-card__value">{value}</p>
    </div>
  );
}

export default StatCard;
