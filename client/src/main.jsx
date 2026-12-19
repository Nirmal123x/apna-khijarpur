import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { initPerfGuards } from "./utils/perf";
import "./index.css";
import "./styles/creative.css";
import "./styles/lookOutlines.css";
import "./styles/accessibility.css";

initPerfGuards();

if ("serviceWorker" in navigator) {
  window.addEventListener(
    "load",
    () => {
      navigator.serviceWorker
        .getRegistration("/")
        .then((existing) => {
          if (existing?.active?.scriptURL?.endsWith("/sw.js")) {
            return existing;
          }
          return navigator.serviceWorker.register("/sw.js");
        })
        .catch(() => {
          // Service worker registration is optional in unsupported contexts
        });
    },
    { once: true }
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
