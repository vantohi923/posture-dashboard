// Ziua 10: testez cele 3 situații ale componentei (date / eroare / zi fără date),
// FĂRĂ server: înlocuiesc api.ts cu o „dublură” (mock) căreia îi spun eu ce să răspundă.
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getDailyStats } from "../api";
import TodayStats from "./TodayStats";

vi.mock("../api");   // toate funcțiile din api.ts devin mock-uri

describe("TodayStats", () => {
  beforeEach(() => {
    vi.mocked(getDailyStats).mockReset();
  });

  it("afișează cardurile când serverul răspunde", async () => {
    vi.mocked(getDailyStats).mockResolvedValue({
      date: "2026-12-22",
      secondsPerPosture: { drept: 375, cocosat: 90, aplecat: 30 },
      totalSeconds: 495,
      badPosturePercent: 24.2,
    });

    render(<TodayStats refreshKey={0} />);

    // findBy... AȘTEAPTĂ să apară textul (datele vin asincron, după useEffect)
    expect(await screen.findByText("6 min 15 s")).toBeInTheDocument();   // drept
    expect(screen.getByText("2 min")).toBeInTheDocument();               // 90 + 30 = 120 s
    expect(screen.getByText("24.2 %")).toBeInTheDocument();
  });

  it("afișează un mesaj de eroare când serverul nu răspunde", async () => {
    vi.mocked(getDailyStats).mockRejectedValue(new Error("Failed to fetch"));

    render(<TodayStats refreshKey={0} />);

    expect(await screen.findByText(/posture-api nu răspunde/)).toBeInTheDocument();
  });

  it("spune că nu există date într-o zi fără înregistrări", async () => {
    vi.mocked(getDailyStats).mockResolvedValue({
      date: "2026-12-22",
      secondsPerPosture: { drept: 0, cocosat: 0, aplecat: 0 },
      totalSeconds: 0,
      badPosturePercent: 0,
    });

    render(<TodayStats refreshKey={0} />);

    expect(await screen.findByText(/nu există încă date/)).toBeInTheDocument();
  });
});
