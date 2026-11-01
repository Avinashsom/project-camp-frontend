import React from "react";
import ReactDOM from "react-dom/client";
import App from "@/App";
import { registerSessionHandler } from "@/lib/session";
import "@/styles/index.css";

registerSessionHandler();

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
