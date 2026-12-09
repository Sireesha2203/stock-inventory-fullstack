import { useEffect, useState } from "react";
import { fetchOrders, updateOrderStatus } from "../services/OrderServices";
import {
    Button, Typography, Container, Paper,
    Grid, Card, CardContent, CardActions, Chip, CircularProgress,
    Box, IconButton, Tooltip
} from "@mui/material";
import { createTheme, ThemeProvider, styled } from '@mui/material/styles';
import { Refresh as RefreshIcon, LocalShipping as ShippingIcon, CheckCircleOutline as DeliveredIcon } from '@mui/icons-material';

// Define a custom theme for a professional and attractive look
const theme = createTheme({
    typography: {
        // Updated font stack for broader compatibility and modern look
        fontFamily: [
            'Inter', // Preferred modern font
            'Roboto', // Material-UI's default fallback
            '"Helvetica Neue"',
            'Arial',
            'sans-serif',
            '"Apple Color Emoji"',
            '"Segoe UI Emoji"',
            '"Segoe UI Symbol"',
        ].join(','),
        h4: {
            fontWeight: 700,
            color: '#2c3e50', // Dark grey for headings
            marginBottom: '1.5rem',
        },
        h5: {
            fontWeight: 600,
            color: '#34495e', // Slightly lighter dark grey
        },
        subtitle1: {
            fontWeight: 600,
            color: '#555',
        },
        body1: {
            fontSize: '1rem',
            color: '#444',
        },
        body2: {
            fontSize: '0.9rem',
            color: '#666',
        },
    },
    palette: {
        primary: {
            main: '#4A90E2', // A fresh, modern blue
            light: '#7AAFFF',
            dark: '#3A7AD9',
            contrastText: '#fff',
        },
        secondary: {
            main: '#00B8D9', // A vibrant, clean cyan
            light: '#62E7FF',
            dark: '#008C9E',
            contrastText: '#fff',
        },
        error: {
            main: '#E53935', // Standard red for errors/pending
            light: '#EF5350',
            dark: '#C62828',
        },
        warning: {
            main: '#FFA726', // Orange for warning/shipped
            light: '#FFB74D',
            dark: '#FB8C00',
        },
        success: {
            main: '#66BB6A', // Green for success/delivered
            light: '#81C784',
            dark: '#388E3C',
        },
        background: {
            default: '#F5F7FA', // Light, subtle grey for overall background
            paper: '#FFFFFF',   // Pure white for cards/papers
        },
    },
    components: {
        MuiCard: {
            styleOverrides: {
                root: {
                    borderRadius: '16px', // Even more rounded corners
                    boxShadow: '0 10px 30px rgba(0,0,0,0.08)', // More pronounced, softer shadow
                    transition: 'transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out',
                    '&:hover': {
                        transform: 'translateY(-10px)',
                        boxShadow: '0 15px 35px rgba(0,0,0,0.15)',
                    },
                    display: 'flex', // Enable flex for vertical layout
                    flexDirection: 'column',
                    height: '100%', // Ensure cards take full height in grid
                },
            },
        },
        MuiCardContent: {
            styleOverrides: {
                root: {
                    flexGrow: 1, // Allow content to grow, pushing actions to bottom
                },
            },
        },
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: '10px', // More rounded buttons
                    textTransform: 'none', // Keep text natural
                    fontWeight: 600,
                    padding: '12px 20px',
                    transition: 'background-color 0.3s ease-in-out, transform 0.2s ease-in-out',
                    '&:hover': {
                        transform: 'translateY(-2px)',
                    },
                },
            },
        },
        MuiChip: {
            styleOverrides: {
                root: {
                    fontWeight: 700,
                    fontSize: '0.9rem',
                    padding: '6px 12px',
                    borderRadius: '8px',
                    minWidth: '100px', // Give chips a minimum width for consistency
                    justifyContent: 'center', // Center text within chip
                },
            },
        },
    },
});

const AdminOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null); // State for error messages

    const loadOrders = async () => {
        setLoading(true); // Set loading true on refresh as well
        setError(null);    // Clear previous errors
        try {
            const data = await fetchOrders();
            setOrders(data);
        } catch (err) {
            console.error("Failed to fetch orders:", err);
            setError("Failed to load orders. Please check your connection and try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadOrders();
    }, []);

    const handleStatusChange = async (orderId, currentStatus, newStatus) => {
        if (currentStatus === newStatus) return; // Prevent unnecessary calls if already in target status

        try {
            await updateOrderStatus(orderId, newStatus);
            setOrders((prevOrders) =>
                prevOrders.map((order) =>
                    // IMPORTANT: Use 'order.orderId' to match the DTO property name
                    order.orderId === orderId ? { ...order, status: newStatus } : order
                )
            );
            setError(null); // Clear any errors on successful update
        } catch (err) {
            console.error(`Failed to update status for order ${orderId}:`, err);
            setError(`Failed to update status for order #${orderId} to ${newStatus}.`);
        }
    };

    // Helper to get status color
    const getStatusColor = (status) => {
        switch (status) {
            case "PENDING": return "error";    // Red for pending
            case "SHIPPED": return "warning";  // Amber for shipped
            case "DELIVERED": return "success"; // Green for delivered
            default: return "default";
        }
    };

    return (
        <ThemeProvider theme={theme}> {/* Apply the custom theme */}
            {/* Main Container - now takes full width for better page fitting */}
            <Container disableGutters maxWidth={false} sx={{ // disableGutters removes horizontal padding, maxWidth={false} makes it 100% width
                bgcolor: 'background.default',
                minHeight: '100vh', // Ensure it covers the full viewport height
                py: 6, // Vertical padding
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center', // Center content horizontally within this full-width container
            }}>
                <Box sx={{ maxWidth: '1200px', width: '100%', px: { xs: 2, md: 4 } }}> {/* Content wrapper for max width and padding */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                        <Typography variant="h4">
                            Order Management Dashboard
                        </Typography>
                        <Tooltip title="Refresh Orders">
                            <IconButton onClick={loadOrders} disabled={loading} color="primary" size="large">
                                <RefreshIcon sx={{ fontSize: '2rem' }} />
                            </IconButton>
                        </Tooltip>
                    </Box>

                    {/* Display error message if any */}
                    {error && (
                        <Paper elevation={3} sx={{ p: 2, mb: 4, backgroundColor: theme.palette.error.main, color: 'white', borderRadius: 2, textAlign: 'center' }}>
                            <Typography variant="body1" sx={{ fontWeight: 'bold' }}>{error}</Typography>
                        </Paper>
                    )}

                    {loading ? (
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mt: 8 }}>
                            <CircularProgress color="primary" size={60} />
                            <Typography variant="h6" sx={{ mt: 3, color: 'text.secondary' }}>Loading orders, please wait...</Typography>
                        </Box>
                    ) : orders.length === 0 ? (
                        <Paper elevation={3} sx={{ p: 4, mt: 4, textAlign: 'center', borderRadius: 2, bgcolor: theme.palette.background.paper }}>
                            <Typography variant="h5" color="text.secondary">No orders found.</Typography>
                            <Typography variant="body1" sx={{ mt: 1, color: 'text.secondary' }}>It looks like there are no orders to manage yet. Try placing some orders!</Typography>
                        </Paper>
                    ) : (
                        <Grid container spacing={4} justifyContent="center"> {/* Added justifyContent="center" to center cards horizontally */}
                            {orders.map((order) => (
                                <Grid item xs={12} sm={6} md={4} key={order.orderId} sx={{ display: 'flex' }}> {/* display:flex, height:100% for consistent card heights */}
                                    <Card sx={{ width: '100%' }}> {/* Card takes full width of its grid item */}
                                        <CardContent>
                                            <Typography variant="h5" sx={{ mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                                                Order #{order.orderId}
                                            </Typography>
                                            <Typography variant="body1" color="text.secondary" sx={{ mb: 0.5 }}>
                                                Customer: <span style={{ fontWeight: 500, color: theme.palette.primary.dark }}>{order.customerEmail || 'N/A'}</span>
                                            </Typography>
                                            <Typography variant="body1" color="text.secondary" sx={{ mb: 0.5 }}>
                                                Total: <span style={{ fontWeight: 500, color: theme.palette.success.dark }}>${order.totalAmount ? order.totalAmount.toFixed(2) : '0.00'}</span>
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                                                Date: <span style={{ fontWeight: 500 }}>{order.orderDate ? new Date(order.orderDate).toLocaleString() : 'N/A'}</span>
                                            </Typography>

                                            {/* Order Status Chip */}
                                            <Chip
                                                label={order.status.replace(/_/g, ' ')} // Replace all underscores for better display
                                                color={getStatusColor(order.status)}
                                                sx={{ fontWeight: 'bold', px: 1, py: 0.5, borderRadius: '6px', fontSize: '0.85rem' }}
                                            />

                                            {/* Order Items Section */}
                                            <Typography variant="subtitle1" sx={{ mt: 2, mb: 1, fontWeight: 'bold', color: theme.palette.primary.main }}>
                                                Items:
                                            </Typography>
                                            <Box sx={{ maxHeight: 100, overflowY: 'auto', p: 1, bgcolor: '#fbfbfb', borderRadius: '8px', border: '1px solid #e0e0e0' }}>
                                            {order.orderItems && order.orderItems.length > 0 ? (
                                                <ul style={{ listStyleType: 'none', padding: 0, margin: 0 }}>
                                                    {order.orderItems.map((item) => (
                                                        <li key={item.id} style={{ marginBottom: '4px' }}>
                                                            <Typography variant="body2" sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                                <span style={{ fontWeight: 600, color: '#444' }}>{item.productName || 'Unknown Product'}</span>
                                                                <span style={{ color: theme.palette.grey[700] }}>Qty: {item.quantity || 0}</span>
                                                            </Typography>
                                                        </li>
                                                    ))}
                                                </ul>
                                            ) : (
                                                <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>No items listed for this order.</Typography>
                                            )}
                                            </Box>
                                        </CardContent>
                                        <CardActions sx={{ justifyContent: 'flex-end', p: 2, borderTop: '1px solid #e0e0e0', gap: 1 }}>
                                            <Button
                                                variant="contained"
                                                color="primary"
                                                startIcon={<ShippingIcon />}
                                                onClick={() => handleStatusChange(order.orderId, order.status, "SHIPPED")}
                                                disabled={order.status === "SHIPPED" || order.status === "DELIVERED"}
                                                sx={{ flexGrow: 1 }}
                                            >
                                                Mark as Shipped
                                            </Button>
                                            <Button
                                                variant="contained"
                                                color="secondary"
                                                startIcon={<DeliveredIcon />}
                                                onClick={() => handleStatusChange(order.orderId, order.status, "DELIVERED")}
                                                disabled={order.status === "DELIVERED"}
                                                sx={{ flexGrow: 1 }}
                                            >
                                                Mark as Delivered
                                            </Button>
                                        </CardActions>
                                    </Card>
                                </Grid>
                            ))}
                        </Grid>
                    )}
                </Box>
            </Container>
        </ThemeProvider>
    );
};

export default AdminOrders;
