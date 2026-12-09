import { useState } from "react";
import { Container, TextField, Button, Typography, Select, MenuItem, Box, Card } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { Person, Email, Phone, Lock, Public, AutoGraph, HourglassBottom, Inventory } from "@mui/icons-material";

const SignUp = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    country: "",
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};
    if (!user.name) {
      newErrors.name = "Full Name is required.";
    }

    if (!user.email) {
      newErrors.email = "Email is required.";
    } else if (!/\S+@\S+\.\S+/.test(user.email)) {
      newErrors.email = "Invalid email format.";
    }

    if (!user.phone) {
      newErrors.phone = "Phone number is required.";
    } else if (!/^\d{10,}$/.test(user.phone)) {
      newErrors.phone = "Phone number must be at least 10 digits.";
    }

    if (!user.password) {
      newErrors.password = "Password is required.";
    } else if (user.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters.";
    }

    if (!user.country) {
      newErrors.country = "Please select a country.";
    }

    return newErrors;
  };

  const handleChange = (e) => {
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      console.log("Signup Details:", user);
      alert("Signup successful! Redirecting to login...");
      navigate("/customer-login");
    }
  };

  return (
    <Container maxWidth="lg" style={{ height: "100vh", display: "flex", flexDirection: "row", flexWrap: "nowrap", alignItems: "center", justifyContent: "center", gap: "40px" ,background: "linear-gradient(135deg, #1E1E1E, #333, #555)", color: "white" }}>
      {/* Left Content Section */}
      <Box style={{ width: "50%", padding: "40px", textAlign: "left" }}>
        <Typography variant="h3" gutterBottom>Transform Your Inventory Management</Typography>
        <Typography variant="h6" style={{ marginBottom: "20px", color: "#666" }}>
          Join thousands of businesses improving efficiency with our system.
        </Typography>
        <Typography variant="body1" style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "15px" }}>
          <HourglassBottom color="primary" /> 1-3 hrs saved daily in order processing
        </Typography>
        <Typography variant="body1" style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "15px" }}>
          <Inventory color="secondary" /> 20-30% reduction in inventory costs
        </Typography>
        <Typography variant="body1" style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "15px" }}>
          <AutoGraph color="success" /> 30-50% automation of manual tasks
        </Typography>
      </Box>

      {/* Right Signup Form Section */}
      <Card style={{ width: "50%", padding: "40px", background: "white", boxShadow: "0px 4px 10px rgba(0,0,0,0.1)", borderRadius: "10px" }}>
        <Typography variant="h4" gutterBottom>Sign Up</Typography>
        <form onSubmit={handleSubmit}>
          <TextField
            label="Full Name"
            name="name"
            fullWidth
            margin="normal"
            variant="outlined"
            onChange={handleChange}
            error={!!errors.name}
            helperText={errors.name}
            InputProps={{ startAdornment: <Person style={{ marginRight: "10px" }} /> }}
          />
          <TextField
            label="Email"
            name="email"
            type="email"
            fullWidth
            margin="normal"
            variant="outlined"
            onChange={handleChange}
            error={!!errors.email}
            helperText={errors.email}
            InputProps={{ startAdornment: <Email style={{ marginRight: "10px" }} /> }}
          />
          <TextField
            label="Phone Number"
            name="phone"
            type="tel"
            fullWidth
            margin="normal"
            variant="outlined"
            onChange={handleChange}
            error={!!errors.phone}
            helperText={errors.phone}
            InputProps={{ startAdornment: <Phone style={{ marginRight: "10px" }} /> }}
          />
          <TextField
            label="Password"
            name="password"
            type="password"
            fullWidth
            margin="normal"
            variant="outlined"
            onChange={handleChange}
            error={!!errors.password}
            helperText={errors.password}
            InputProps={{ startAdornment: <Lock style={{ marginRight: "10px" }} /> }}
          />
          <Select
            name="country"
            fullWidth
            variant="outlined"
            margin="normal"
            onChange={handleChange}
            error={!!errors.country}
            displayEmpty
          >
            <MenuItem value="" disabled><Public style={{ marginRight: "10px" }} /> Select Country</MenuItem>
            <MenuItem value="USA">United States</MenuItem>
            <MenuItem value="India">India</MenuItem>
            <MenuItem value="Canada">Canada</MenuItem>
            <MenuItem value="UK">United Kingdom</MenuItem>
          </Select>
          {errors.country && <Typography color="error">{errors.country}</Typography>}

          <Button type="submit" variant="contained" color="primary" fullWidth style={{ marginTop: "20px" }}>
            Sign Up
          </Button>
        </form>
        <Typography variant="body2" style={{ marginTop: "10px" }}>
          Already have an account? <Button color="secondary" onClick={() => navigate("/customer-login")}>Login</Button>
        </Typography>
      </Card>
    </Container>
  );
};

export default SignUp;
