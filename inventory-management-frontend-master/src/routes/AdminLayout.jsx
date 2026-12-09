// src/routes/AdminLayout.js
import { Outlet } from "react-router-dom";
import AdminNavbar from "../components/AdminNavbar"; // Correct path to your AdminNavbar
import { Container } from "@mui/material";

const AdminLayout = () => {
  // AdminLayout itself doesn't need the handleLogout function directly anymore
  // as AdminNavbar will import and use it.

  return (
    <>
      <AdminNavbar /> {/* AdminNavbar will handle logout internally */}
      <Container>
        <Outlet />
      </Container>
    </>
  );
};

export default AdminLayout;