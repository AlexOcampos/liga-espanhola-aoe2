import React from "react";
import { createRoot } from "react-dom/client";
import axios from "axios";
import "./index.css";
import App from "./App";
import reportWebVitals from "./reportWebVitals";
import { NavProvider } from "./context/nav_context";
import { setupAuthInterceptor } from "./utils/authSession";

setupAuthInterceptor(axios);

const root = createRoot(document.getElementById("root"));
root.render(
  <NavProvider>
    <App />
  </NavProvider>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
