// src/components/AdminNavbar.js
import { AppBar, Toolbar, Typography, Button } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { logoutUser, getCurrentUser } from "../services/AuthServices"; // Import logoutUser and getCurrentUser

const AdminNavbar = () => {
  const navigate = useNavigate();
  const currentUser = getCurrentUser(); // Get the current user info

  const handleLogoutClick = () => {
    logoutUser(); // Call the logout function from AuthServices
    navigate("/login"); // Redirect to the login page after logout
  };

  return (
    <AppBar position="static" style={{ background: "#1E1E1E" }}>
      <Toolbar>
        <Typography variant="h6" onClick={() => navigate("/admin/dashboard")} style={{ flexGrow: 1, cursor: 'pointer' }}>
          Admin Panel
        </Typography>

        <Button color="inherit" onClick={() => navigate("/admin/products")}>Products</Button>
        <Button color="inherit" onClick={() => navigate("/admin/orders")}>Orders</Button>
        <Button color="inherit" onClick={() => navigate("/admin/stocks")}>Stocks</Button>
        <Button color="inherit" onClick={() => navigate("/admin/suppliers")}>Suppliers</Button>

        {/* Display username if available
        {currentUser && (
          <Typography variant="subtitle1" style={{ marginLeft: '15px', marginRight: '10px' }}>
            Welcome, {currentUser.username}!
          </Typography>
        )} */}

        {/* Logout Button */}
        <Button color="inherit" onClick={handleLogoutClick}>Logout</Button>
      </Toolbar>
    </AppBar>
  );
};

export default AdminNavbar;