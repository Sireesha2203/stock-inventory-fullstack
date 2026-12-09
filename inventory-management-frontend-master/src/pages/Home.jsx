import { useNavigate } from "react-router-dom";
import { Container, Typography, Button, Grid, Card, CardContent, Box } from "@mui/material";

const Home = () => {
  const navigate = useNavigate();

  return (
    <Container maxWidth="lg" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg, #1E1E1E, #333, #555)", color: "white", textAlign: "center", padding: "50px" }}>
      <Box>
        <Typography variant="h2" gutterBottom style={{ fontWeight: "bold" }}>Welcome to Inventory Management</Typography>
        <Typography variant="h5" gutterBottom style={{ marginBottom: "30px", opacity: 0.9 }}>Choose your role to continue</Typography>

        <Grid container spacing={3} justifyContent="center">
          {/* Admin Login Card */}
          <Grid item xs={12} sm={6} md={4}>
            <Card onClick={() => navigate("/login")} style={{ cursor: "pointer", padding: "30px", background: "#FFF", color: "#333", transition: "transform 0.3s", "&:hover": { transform: "scale(1.05)" } }}>
              <CardContent>
                <Typography variant="h4">Admin</Typography>
                <Typography variant="body1">Manage inventory, track orders, and analyze reports.</Typography>
                <Button variant="contained" color="primary" fullWidth style={{ marginTop: "20px" }}>Login</Button>
              </CardContent>
            </Card>
          </Grid>

          {/* Customer Login Card */}
          <Grid item xs={12} sm={6} md={4}>
            <Card style={{ padding: "30px", background: "#FFF", color: "#333", transition: "transform 0.3s", "&:hover": { transform: "scale(1.05)" } }}>
              <CardContent>
                <Typography variant="h4">Customer</Typography>
                <Typography variant="body1"  >View products, place orders, and track purchases.</Typography>
                <Button variant="contained" color="secondary" fullWidth style={{ marginTop: "20px" }} onClick={() => navigate("/login")}>Login</Button>
                <Typography variant="body2" style={{ marginTop: "10px" }}>New user?</Typography>
                <Button variant="outlined" fullWidth onClick={() => navigate("/signup")}>Sign Up</Button>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </Container>
  );
};

export default Home;
