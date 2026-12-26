// Ziua 10: testez formularul ca un utilizator: scriu în câmp, apăs „Salvează”, citesc mesajul.
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getSettings, updateSettings } from "../api";
import SettingsForm from "./SettingsForm";

vi.mock("../api");

describe("SettingsForm", () => {
  beforeEach(() => {
    vi.mocked(getSettings).mockReset();
    vi.mocked(updateSettings).mockReset();
    vi.mocked(getSettings).mockResolvedValue({ id: 1, alertAfterSeconds: 3 });
    localStorage.clear();   // Ziua 22: fiecare test pornește fără cheie salvată
  });

  it("pune în câmp valoarea citită de pe server", async () => {
    render(<SettingsForm />);

    // getByLabelText găsește câmpul după eticheta lui -> verifică și că <label> e legat corect
    const input = screen.getByLabelText(/Alertă după/);
    expect(await screen.findByDisplayValue("3")).toBe(input);
  });

  it("nu trimite la server o valoare greșită", async () => {
    const user = userEvent.setup();
    render(<SettingsForm />);
    const input = await screen.findByDisplayValue("3");

    await user.clear(input);
    await user.type(input, "0");
    await user.click(screen.getByRole("button", { name: "Salvează" }));

    expect(screen.getByRole("status")).toHaveTextContent("între 1 și 600");
    expect(updateSettings).not.toHaveBeenCalled();
  });

  it("salvează o valoare bună și arată mesajul de succes", async () => {
    vi.mocked(updateSettings).mockResolvedValue({ id: 1, alertAfterSeconds: 5 });
    const user = userEvent.setup();
    render(<SettingsForm />);
    const input = await screen.findByDisplayValue("3");

    await user.clear(input);
    await user.type(input, "5");
    await user.type(screen.getByLabelText(/Cheie API/), "cheia-mea");
    await user.click(screen.getByRole("button", { name: "Salvează" }));

    expect(updateSettings).toHaveBeenCalledWith(5, "cheia-mea");
    expect(await screen.findByText(/Salvat/)).toBeInTheDocument();
    // cheia bună rămâne în browser pentru data viitoare
    expect(localStorage.getItem("posture-api-key")).toBe("cheia-mea");
  });

  it("nu trimite la server fără cheie API", async () => {
    const user = userEvent.setup();
    render(<SettingsForm />);
    await screen.findByDisplayValue("3");

    await user.click(screen.getByRole("button", { name: "Salvează" }));

    expect(screen.getByRole("status")).toHaveTextContent("cheia API");
    expect(updateSettings).not.toHaveBeenCalled();
  });

  it("completează cheia salvată anterior în browser", async () => {
    localStorage.setItem("posture-api-key", "cheie-salvata");
    render(<SettingsForm />);

    expect(screen.getByLabelText(/Cheie API/)).toHaveValue("cheie-salvata");
  });

  it("arată mesajul de eroare trimis de server", async () => {
    vi.mocked(updateSettings).mockRejectedValue(new Error("alertAfterSeconds: trebuie sa fie cel mult 600"));
    const user = userEvent.setup();
    render(<SettingsForm />);
    const input = await screen.findByDisplayValue("3");

    await user.clear(input);
    await user.type(input, "10");
    await user.type(screen.getByLabelText(/Cheie API/), "cheia-mea");
    await user.click(screen.getByRole("button", { name: "Salvează" }));

    expect(await screen.findByText(/cel mult 600/)).toBeInTheDocument();
  });
});
