import { useState } from "react";
import { Button, TextField, Typography } from "@mui/material";

const Profile = () => {
  const [user, setUser] = useState({
    name: "John Doe",
    email: "john.doe@example.com",
    address: "123 Main St, City, Country",
  });

  const handleUpdate = () => {
    alert("Profile Updated!");
  };

  return (
    <div style={{ padding: "20px" }}>
      <Typography variant="h2">Your Profile</Typography>
      <TextField label="Name" value={user.name} fullWidth style={{ marginBottom: "10px" }} />
      <TextField label="Email" value={user.email} fullWidth style={{ marginBottom: "10px" }} />
      <TextField label="Address" value={user.address} fullWidth style={{ marginBottom: "10px" }} />
      <Button variant="contained" color="primary" onClick={handleUpdate}>
        Update Profile
      </Button>
    </div>
  );
};

export default Profile;
