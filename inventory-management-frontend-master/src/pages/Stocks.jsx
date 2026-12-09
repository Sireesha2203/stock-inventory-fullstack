import { useEffect, useState } from "react";
// Import the specific update function now
import { fetchStock, updateStockQuantityApi, updateReorderLevelApi, deleteStock } from "../services/StockServices";
import {
    Button, Typography, Container, Paper,
    Grid, Card, CardContent, Chip, CircularProgress,
    Box, IconButton, Tooltip, TextField, InputAdornment,
    Snackbar, Alert, Divider // Import Snackbar and Alert
} from "@mui/material";
import { createTheme, ThemeProvider, responsiveFontSizes } from '@mui/material/styles'; // Import responsiveFontSizes
import { Refresh as RefreshIcon, Add as AddIcon, Remove as RemoveIcon, Inventory as InventoryIcon, Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';

// Define a custom theme for a professional and attractive look
let theme = createTheme({ // Use 'let' so we can re-assign after responsiveFontSizes
    typography: {
        fontFamily: [
            'Inter',
            'Roboto',
            '"Helvetica Neue"',
            'Arial',
            'sans-serif',
            '"Apple Color Emoji"',
            '"Segoe UI Emoji"',
            '"Segoe UI Symbol"',
        ].join(','),
        h4: {
            fontWeight: 700,
            color: '#2c3e50',
            marginBottom: '1.5rem',
            fontSize: '2.2rem', // Adjusted for better visual hierarchy
            '@media (max-width:600px)': {
                fontSize: '1.8rem',
            },
        },
        h5: {
            fontWeight: 600,
            color: '#34495e',
            fontSize: '1.6rem', // Adjusted for better visual hierarchy
            '@media (max-width:600px)': {
                fontSize: '1.4rem',
            },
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
            main: '#4A90E2', // Modern Blue
            light: '#7AAFFF',
            dark: '#3A7AD9',
            contrastText: '#fff',
        },
        secondary: {
            main: '#00B8D9', // Vibrant Cyan
            light: '#62E7FF',
            dark: '#008C9E',
            contrastText: '#fff',
        },
        error: {
            main: '#E53935', // Standard Red
            light: '#EF5350',
            dark: '#C62828',
        },
        warning: {
            main: '#FFA726', // Orange for warning/reorder
            light: '#FFB74D',
            dark: '#FB8C00',
        },
        success: {
            main: '#66BB6A', // Green for in stock
            light: '#81C784',
            dark: '#388E3C',
        },
        background: {
            default: '#F5F7FA',
            paper: '#FFFFFF',
        },
    },
    components: {
        MuiCard: {
            styleOverrides: {
                root: {
                    borderRadius: '16px',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
                    transition: 'transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out',
                    '&:hover': {
                        transform: 'translateY(-10px)',
                        boxShadow: '0 15px 35px rgba(0,0,0,0.15)',
                    },
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100%',
                },
            },
        },
        MuiCardContent: {
            styleOverrides: {
                root: {
                    flexGrow: 1,
                    padding: '24px', // Consistent padding
                    '&:last-child': { // Fix for CardContent's default last-child padding
                        paddingBottom: '24px',
                    },
                },
            },
        },
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: '10px',
                    textTransform: 'none',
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
                    minWidth: '100px',
                    justifyContent: 'center',
                },
            },
        },
        MuiTextField: {
            styleOverrides: {
                root: {
                    '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                    },
                },
            },
        },
    },
});

// Apply responsive font sizes
theme = responsiveFontSizes(theme);

const Stocks = () => {
    const [stockItems, setStockItems] = useState([]);
    const [loading, setLoading] = useState(true);
    // Renamed error to localError to avoid confusion with snackbar error
    const [localError, setLocalError] = useState(null);
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [snackbarSeverity, setSnackbarSeverity] = useState('info'); // 'success', 'warning', 'error', 'info'

    // State to hold quantities being edited in text fields
    const [editQuantities, setEditQuantities] = useState({});

    const loadStock = async () => {
        setLoading(true);
        setLocalError(null);
        try {
            const data = await fetchStock();
            setStockItems(data);
            // Initialize editQuantities with current stock quantities
            const initialEditQuantities = {};
            data.forEach(item => {
                initialEditQuantities[item.productId] = item.quantity;
            });
            setEditQuantities(initialEditQuantities);
        } catch (err) {
            console.error("Error fetching stock data:", err);
            setLocalError("Failed to load stock data. Please refresh.");
            setSnackbarMessage("Failed to load stock data.");
            setSnackbarSeverity("error");
            setSnackbarOpen(true);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadStock();
    }, []);

    // Handles changes in the direct quantity input field
    const handleQuantityInputChange = (productId, value) => {
        setEditQuantities(prev => ({
            ...prev,
            [productId]: value
        }));
    };

    // Handles updating stock quantity via direct input or buttons
    const handleUpdateStockQuantity = async (productId, currentQuantity, changeType, manualValue = null) => {
        let newQuantity;

        if (changeType === 'manual') {
            newQuantity = parseInt(manualValue, 10);
            if (isNaN(newQuantity) || newQuantity < 0) {
                setLocalError("Invalid quantity. Please enter a non-negative number.");
                setSnackbarMessage("Invalid quantity. Please enter a non-negative number.");
                setSnackbarSeverity("error");
                setSnackbarOpen(true);
                return;
            }
        } else if (changeType === 'increment') {
            newQuantity = currentQuantity + 1;
        } else if (changeType === 'decrement') {
            newQuantity = currentQuantity - 1;
        } else if (changeType === 'receive') { // For "Receive Shipment" button
            newQuantity = currentQuantity + 50; // Example: Add 50 units for a shipment
        }

        if (newQuantity < 0) {
            setLocalError("Quantity cannot go below zero.");
            setSnackbarMessage("Quantity cannot go below zero.");
            setSnackbarSeverity("warning");
            setSnackbarOpen(true);
            return;
        }

        try {
            // Call the specific API for quantity update
            await updateStockQuantityApi(productId, newQuantity);
            // Update local state to reflect the change immediately
            setStockItems((prevStock) =>
                prevStock.map((item) =>
                    item.productId === productId ? { ...item, quantity: newQuantity } : item
                )
            );
            // Also update the editQuantities state
            setEditQuantities(prev => ({
                ...prev,
                [productId]: newQuantity // Ensure the text field also updates
            }));

            setLocalError(null); // Clear local error on success
            setSnackbarMessage(`Stock for ${stockItems.find(s => s.productId === productId)?.productName || 'product'} updated successfully!`);
            setSnackbarSeverity("success");
            setSnackbarOpen(true);
        } catch (err) {
            console.error(`Error updating stock for product ${productId}:`, err);
            const msg = err.message || `Failed to update stock for ${stockItems.find(s => s.productId === productId)?.productName || 'product'}.`;
            setLocalError(msg);
            setSnackbarMessage(msg);
            setSnackbarSeverity("error");
            setSnackbarOpen(true);
        }
    };

    const handleCloseSnackbar = (event, reason) => {
        if (reason === 'clickaway') {
            return;
        }
        setSnackbarOpen(false);
    };

    // Helper to get status color and label
    const getStockStatus = (quantity, reorderLevel) => {
        if (quantity === 0) {
            return { label: "Out of Stock", color: "error" };
        } else if (quantity <= reorderLevel) {
            return { label: "Low Stock", color: "warning" };
        } else {
            return { label: "In Stock", color: "success" };
        }
    };

    return (
        <ThemeProvider theme={theme}>
            <Container disableGutters maxWidth={false} sx={{
                bgcolor: 'background.default',
                minHeight: '100vh',
                py: 6,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
            }}>
                <Box sx={{ maxWidth: '1200px', width: '100%', px: { xs: 2, md: 4 } }}>
                    {/* Header with Stock Inventory Title and Refresh Button */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                        <Typography variant="h4">
                            Stock Inventory
                        </Typography>
                        <Tooltip title="Refresh Stock Data">
                            <IconButton onClick={loadStock} disabled={loading} color="primary" size="large">
                                <RefreshIcon sx={{ fontSize: '2rem' }} />
                            </IconButton>
                        </Tooltip>
                    </Box>

                    {/* Display local error message if any */}
                    {localError && (
                        <Paper elevation={3} sx={{ p: 2, mb: 4, backgroundColor: theme.palette.error.main, color: 'white', borderRadius: 2, textAlign: 'center' }}>
                            <Typography variant="body1" sx={{ fontWeight: 'bold' }}>{localError}</Typography>
                        </Paper>
                    )}

                    {loading ? (
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mt: 8 }}>
                            <CircularProgress color="primary" size={60} />
                            <Typography variant="h6" sx={{ mt: 3, color: 'text.secondary' }}>Loading stock data, please wait...</Typography>
                        </Box>
                    ) : stockItems.length === 0 ? (
                        <Paper elevation={3} sx={{ p: 4, mt: 4, textAlign: 'center', borderRadius: 2, bgcolor: theme.palette.background.paper }}>
                            <Typography variant="h5" color="text.secondary">No stock entries found.</Typography>
                            <Typography variant="body1" sx={{ mt: 1, color: 'text.secondary' }}>Add products to see their stock here.</Typography>
                        </Paper>
                    ) : (
                        <Grid container spacing={4} justifyContent="center">
                            {stockItems.map((item) => {
                                const status = getStockStatus(item.quantity, item.reorderLevel);
                                return (
                                    <Grid item xs={12} sm={6} md={4} key={item.stockId} sx={{ display: 'flex' }}>
                                        <Card sx={{ width: '100%' }}>
                                            <CardContent>
                                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
                                                    <InventoryIcon color="primary" sx={{ mr: 1, fontSize: '1.8rem' }} />
                                                    <Typography variant="h5" component="div">
                                                        {item.productName || 'Unknown Product'}
                                                    </Typography>
                                                </Box>

                                                <Typography variant="body1" color="text.secondary" sx={{ mb: 0.5 }}>
                                                    Product ID: <Box component="span" sx={{ fontWeight: 500, color: theme.palette.text.primary }}>{item.productId}</Box>
                                                </Typography>
                                                <Typography variant="body1" color="text.secondary" sx={{ mb: 0.5 }}>
                                                    Reorder Level: <Box component="span" sx={{ fontWeight: 500, color: theme.palette.text.primary }}>{item.reorderLevel}</Box>
                                                </Typography>

                                                <Box sx={{ display: 'flex', alignItems: 'center', mt: 1.5, mb: 2 }}>
                                                    <Typography variant="body1" color="text.secondary" sx={{ mr: 1 }}>
                                                        Current Quantity:
                                                    </Typography>
                                                    <Chip
                                                        label={item.quantity}
                                                        color={status.color}
                                                        sx={{ fontWeight: 'bold', px: 1, py: 0.5, borderRadius: '6px', fontSize: '0.9rem' }}
                                                    />
                                                    <Chip
                                                        label={status.label}
                                                        color={status.color}
                                                        sx={{ ml: 1, fontWeight: 'bold', px: 1, py: 0.5, borderRadius: '6px', fontSize: '0.85rem' }}
                                                    />
                                                </Box>


                                                <Divider sx={{ mb: 2 }} />

                                                {/* Quantity Adjuster and Manual Input */}
                                                <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
                                                    <TextField
                                                        label="Adjust Quantity"
                                                        type="number"
                                                        value={editQuantities[item.productId]}
                                                        onChange={(e) => handleQuantityInputChange(item.productId, e.target.value)}
                                                        onBlur={() => handleUpdateStockQuantity(item.productId, item.quantity, 'manual', editQuantities[item.productId])}
                                                        size="small"
                                                        sx={{ width: { xs: '100%', sm: 'auto' } }}
                                                        InputProps={{
                                                            startAdornment: (
                                                                <InputAdornment position="start">
                                                                    <InventoryIcon color="action" />
                                                                </InputAdornment>
                                                            ),
                                                        }}
                                                    />
                                                    <Box sx={{ display: 'flex', gap: 1, flexShrink: 0 }}>
                                                        <Tooltip title="Decrease by 1">
                                                            <Button
                                                                variant="outlined"
                                                                color="error"
                                                                onClick={() => handleUpdateStockQuantity(item.productId, item.quantity, 'decrement')}
                                                                disabled={item.quantity <= 0}
                                                                sx={{ minWidth: '40px', px: '8px', borderRadius: '8px' }}
                                                            >
                                                                <RemoveIcon />
                                                            </Button>
                                                        </Tooltip>
                                                        <Tooltip title="Increase by 1">
                                                            <Button
                                                                variant="outlined"
                                                                color="success"
                                                                onClick={() => handleUpdateStockQuantity(item.productId, item.quantity, 'increment')}
                                                                sx={{ minWidth: '40px', px: '8px', borderRadius: '8px' }}
                                                            >
                                                                <AddIcon />
                                                            </Button>
                                                        </Tooltip>
                                                    </Box>
                                                </Box>

                                                <Button
                                                    variant="contained"
                                                    color="primary"
                                                    onClick={() => handleUpdateStockQuantity(item.productId, item.quantity, 'receive')}
                                                    startIcon={<AddIcon />}
                                                    sx={{ mt: 2, width: '100%', textTransform: 'none' }}
                                                >
                                                    Receive Shipment (+50)
                                                </Button>

                                            </CardContent>
                                        </Card>
                                    </Grid>
                                );
                            })}
                        </Grid>
                    )}
                </Box>
            </Container>

            {/* Snackbar for notifications */}
            <Snackbar
                open={snackbarOpen}
                autoHideDuration={4000} // Shorter duration for stock updates
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }} // Position at bottom center
            >
                <Alert onClose={handleCloseSnackbar} severity={snackbarSeverity} sx={{ width: '100%' }}>
                    {snackbarMessage}
                </Alert>
            </Snackbar>
        </ThemeProvider>
    );
};

export default Stocks;
