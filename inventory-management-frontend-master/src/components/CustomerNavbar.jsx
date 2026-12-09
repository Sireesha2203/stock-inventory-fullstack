import { AppBar, Toolbar, Typography, Button, Box } from "@mui/material";
import { Link } from "react-router-dom";

const CustomerNavbar = () => {
  return (
    <AppBar position="static" style={{ background: "#1976D2" }}>
      <Toolbar>
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          Customer Panel
        </Typography>

        <Box>
          <Button color="inherit" component={Link} to="/customer">
            Home
          </Button>
          <Button color="inherit" component={Link} to="/customer/orders">
            My Orders
          </Button>
          <Button color="inherit" component={Link} to="/customer/profile">
            Profile
          </Button>
          <Button color="inherit" component={Link} to="/logout">
            Logout
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default CustomerNavbar;
