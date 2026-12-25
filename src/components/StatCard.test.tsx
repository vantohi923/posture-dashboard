// Ziua 10: test de COMPONENTĂ — o desenez în „browserul” simulat și verific ce vede utilizatorul.
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import StatCard from "./StatCard";

describe("StatCard", () => {
  it("afișează titlul și valoarea primite prin props", () => {
    render(<StatCard title="Drept azi" value="6 min 15 s" />);

    expect(screen.getByText("Drept azi")).toBeInTheDocument();
    expect(screen.getByText("6 min 15 s")).toBeInTheDocument();
  });

  it("primește clasa de culoare după tone", () => {
    const { container } = render(<StatCard title="Postură greșită" value="40 %" tone="bad" />);

    expect(container.firstChild).toHaveClass("stat-card--bad");
  });
});
