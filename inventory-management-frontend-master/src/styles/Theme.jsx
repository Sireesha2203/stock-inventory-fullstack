import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    primary: {
      main: "#007bff",
    },
    secondary: {
      main: "#6c757d",
    },
    error: {
      main: "#dc3545",
    },
    background: {
      default: "#f8f9fa",
    },
  },
  typography: {
    fontFamily: "Roboto, Arial, sans-serif",
    h2: {
      fontWeight: 600,
      color: "#333",
    },
  },
});

export default Theme;
