import { useEffect, useState } from "react";
import { fetchProducts } from "../services/ProductServices";
import { Grid, Card, CardContent, Typography, Button, CircularProgress, Container } from "@mui/material";

const CustomerDashboard = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts()
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching products:", error);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <Container style={{ textAlign: "center", padding: "50px" }}>
        <CircularProgress />
        <Typography variant="h6">Loading Products...</Typography>
      </Container>
    );
  }

  return (
    <Container style={{ padding: "20px" }}>
      <Typography variant="h2" gutterBottom>Available Products</Typography>
      <Grid container spacing={3}>
        {products.map((product) => (
          <Grid item xs={12} sm={6} md={4} key={product.id}>
            <Card style={{ textAlign: "center", padding: "20px" }}>
              <CardContent>
                <Typography variant="h5">{product.name}</Typography>
                <Typography variant="body2">{product.description}</Typography>
                <Typography variant="h6">${product.price}</Typography>
                <Button variant="contained" color="primary">Buy Now</Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
};

export default CustomerDashboard;


