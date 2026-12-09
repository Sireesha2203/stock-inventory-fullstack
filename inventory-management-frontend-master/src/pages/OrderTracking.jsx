import { useEffect, useState } from "react";
import { fetchOrders } from "../services/orderService";
import { Card, CardContent, Typography } from "@mui/material";

const OrderTracking = () => {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    fetchOrders().then((data) => setOrders(data));
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <Typography variant="h2">Order Tracking</Typography>
      {orders.map((order) => (
        <Card key={order.id} style={{ margin: "10px 0" }}>
          <CardContent>
            <Typography variant="h5">Order ID: {order.id}</Typography>
            <Typography variant="body2">Status: {order.status}</Typography>
            <Typography variant="body2">Date: {order.orderDate}</Typography>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default OrderTracking;
