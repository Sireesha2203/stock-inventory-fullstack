import React from "react";
import ReactDOM from "react-dom/client"; // ✅ Use `react-dom/client` instead of `react-dom`
import { Provider } from "react-redux";
import { store } from "./redux/Store";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import './index.css'; 

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <Provider store={store}>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </Provider>
);
