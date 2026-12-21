import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import { startApiArticles } from "./apiArticles";

// Shows the articles saved from the last visit at once, then asks the publishing API for newer ones.
startApiArticles();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
