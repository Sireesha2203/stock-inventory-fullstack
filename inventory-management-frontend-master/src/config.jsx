// src/config.jsx
const BASE_URL = (process.env.REACT_APP_API_URL || "http://localhost:8081").replace(/\/+$/, "");
const API_BASE_URL = `${BASE_URL}/api`;

export default API_BASE_URL;