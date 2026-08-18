import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

// Font self-hosted (Fontsource) — tanpa fetch CDN eksternal saat runtime.
// Cormorant Garamond: display/historis-emosional · Manrope: UI & body ·
// IBM Plex Mono: metadata arsip.
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/700.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource/manrope/400.css";
import "@fontsource/manrope/500.css";
import "@fontsource/manrope/700.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";

import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
