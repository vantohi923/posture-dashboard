// Ziua 10: rulează înaintea fiecărui fișier de test.
import "@testing-library/jest-dom/vitest";   // adaugă verificări ca expect(...).toBeInTheDocument()
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// După fiecare test șterg ce a desenat, ca testele să nu se influențeze între ele
afterEach(() => {
  cleanup();
});
