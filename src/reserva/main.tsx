import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../styles/tokens.css";
import { ReservaApp } from "./ReservaApp";

// [EN] Public booking widget entry — independent build, same engine as the panel.

createRoot(document.getElementById("reserva")!).render(
  <StrictMode>
    <ReservaApp />
  </StrictMode>,
);
