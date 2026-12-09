import { Container, Grid, Card, CardContent, Typography, Box, Divider, IconButton, Tooltip, List, ListItem, ListItemText, ListItemIcon } from "@mui/material";
import { Bar } from "react-chartjs-2";
import "chart.js/auto";
import { createTheme, ThemeProvider, responsiveFontSizes } from '@mui/material/styles'; // Import responsiveFontSizes
import DashboardIcon from '@mui/icons-material/Dashboard';
import RefreshIcon from '@mui/icons-material/Refresh';
import InventoryIcon from '@mui/icons-material/Inventory'; // For low stock items
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart'; // For orders
import PeopleIcon from '@mui/icons-material/People'; // For customers
import TrendingUpIcon from '@mui/icons-material/TrendingUp'; // For top selling
import WarningIcon from '@mui/icons-material/Warning'; // Specific icon for low stock alerts

// Define a custom theme for the dashboard
let theme = createTheme({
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
        body1: {
            fontSize: '1.1rem',
            color: '#444',
        },
        body2: {
            fontSize: '0.9rem',
            color: '#666',
        },
    },
    palette: {
        primary: {
            main: '#3f51b5', // Deeper blue for primary actions/icons
            light: '#757de8',
            dark: '#002984',
            contrastText: '#fff',
        },
        secondary: { // Used for general background elements
            main: '#f5f5f5',
            light: '#ffffff',
            dark: '#c2c2c2',
        },
        background: {
            default: '#F5F7FA', // Light grey for the overall page background
            paper: '#FFFFFF',   // White for most cards
            darkCard: '#2c3e50', // Slightly softer dark grey for Inventory Summary for better contrast
            lightGreen: '#e8f5e9', // Light green for Orders
            lightBlue: '#e3f2fd',   // Light blue for Customer Insights
            lightOrange: '#fff3e0', // Light orange for Top-Selling Products
            warningRed: '#ffebee', // Very light red for Low Stock Products card background
        },
        text: {
            primary: '#212529',
            secondary: '#6c757d',
            white: '#ffffff', // Explicit white for text on dark backgrounds
        },
        info: { // For "Shipped Orders" and "Active Users" numbers (a bright blue)
            main: '#007bff', // Standard Bootstrap info blue
        },
        success: { // For positive metrics (totals, delivered orders)
            main: '#28a745', // Standard Bootstrap success green
        },
        warning: { // For "Low Stock Alerts" and "Pending Orders"
            main: '#ffc107', // Standard Bootstrap warning orange
            dark: '#e0a800', // Darker orange for emphasis
        },
        error: { // For critical alerts like 'low stock' count
            main: '#dc3545', // Standard Bootstrap error red
        },
    },
    components: {
        MuiCard: {
            styleOverrides: {
                root: {
                    borderRadius: '12px',
                    boxShadow: '0 8px 20px rgba(0,0,0,0.08)',
                    height: '100%', // Ensure cards in a grid item fill height
                    display: 'flex', // Flexbox for content alignment within card
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    transition: 'transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out',
                    '&:hover': {
                        transform: 'translateY(-5px)',
                        boxShadow: '0 12px 25px rgba(0,0,0,0.12)',
                    },
                },
            },
        },
        MuiCardContent: {
            styleOverrides: {
                root: {
                    padding: '24px', // Consistent padding inside cards
                    '&:last-child': {
                        paddingBottom: '24px', // Ensures consistent bottom padding
                    },
                },
            },
        },
        MuiTypography: {
            styleOverrides: {
                root: {
                    '&.MuiTypography-h4': {
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                    },
                    '&.MuiTypography-body1 strong': {
                        fontWeight: 700,
                    }
                }
            }
        },
        MuiDivider: {
            styleOverrides: {
                root: {
                    backgroundColor: 'rgba(255,255,255,0.2)', // Default for dark cards
                    '&.MuiDivider-light': { // For light cards
                        backgroundColor: 'rgba(0,0,0,0.05)',
                    }
                }
            }
        },
        MuiList: {
            styleOverrides: {
                root: {
                    padding: 0, // Remove default padding
                }
            }
        },
        MuiListItem: {
            styleOverrides: {
                root: {
                    paddingLeft: 0,
                    paddingRight: 0,
                }
            }
        },
        MuiListItemIcon: {
            styleOverrides: {
                root: {
                    minWidth: '35px', // Adjust icon spacing
                }
            }
        }
    },
});

// Apply responsive font sizes
theme = responsiveFontSizes(theme);


const AdminDashboard = ({
    totalProducts,
    lowStockProductsCount,
    lowStockProductDetails, // New prop
    totalStockQuantity,
    totalInventoryValue,
    averageProductPrice,
    totalCustomers,
    activeCustomers,
    pendingOrders,
    shippedOrders,
    deliveredOrders,
    weeklySales,
    topSellingProducts,
    refreshData
}) => {
    // --- Sales Chart Data Configuration ---
    const salesChartData = {
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        datasets: [
            {
                label: "Weekly Sales",
                backgroundColor: theme.palette.primary.main,
                borderColor: theme.palette.primary.dark,
                borderWidth: 1,
                borderRadius: 8,
                hoverBackgroundColor: theme.palette.primary.light,
                hoverBorderColor: theme.palette.primary.main,
                data: weeklySales,
                barThickness: 30,
                maxBarThickness: 40,
            },
        ],
    };

    // --- Sales Chart Options for Visual Appeal and Readability ---
    const salesChartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: true,
                position: 'top',
                labels: {
                    color: theme.palette.text.secondary,
                    font: {
                        size: 14,
                        weight: '600',
                    },
                },
            },
            tooltip: {
                mode: 'index',
                intersect: false,
                backgroundColor: 'rgba(0,0,0,0.85)',
                titleColor: 'white',
                bodyColor: 'white',
                borderColor: 'rgba(255,255,255,0.2)',
                borderWidth: 1,
                cornerRadius: 6,
                padding: 12,
                callbacks: {
                    label: function(context) {
                        let label = context.dataset.label || '';
                        if (label) {
                            label += ': ';
                        }
                        if (context.parsed.y !== null) {
                            label += new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(context.parsed.y);
                        }
                        return label;
                    }
                }
            },
            title: {
                display: true,
                text: 'Weekly Sales Performance',
                font: {
                    size: 18,
                    weight: 'bold',
                    color: theme.palette.text.primary,
                },
                padding: {
                    top: 10,
                    bottom: 20,
                },
            },
        },
        scales: {
            x: {
                grid: {
                    display: false,
                    drawBorder: false,
                },
                ticks: {
                    color: theme.palette.text.secondary,
                    font: {
                        size: 13,
                        weight: 'bold',
                    },
                },
            },
            y: {
                beginAtZero: true,
                grid: {
                    color: 'rgba(0, 0, 0, 0.08)',
                    borderDash: [5, 5],
                    drawBorder: false,
                },
                ticks: {
                    color: theme.palette.text.secondary,
                    font: {
                        size: 13,
                    },
                    callback: function(value) {
                        return '$' + value.toLocaleString();
                    },
                },
            },
        },
        animation: {
            duration: 1500,
            easing: 'easeOutQuart',
        },
    };

    return (
        <ThemeProvider theme={theme}>
            <Container disableGutters maxWidth={false} sx={{
                bgcolor: theme.palette.background.default,
                minHeight: "100vh",
                py: 6,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
            }}>
                <Box sx={{ maxWidth: '1200px', width: '100%', px: { xs: 2, md: 4 } }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                        <Typography variant="h4" sx={{ display: 'flex', alignItems: 'center', gap: 1, color: theme.palette.text.primary }}>
                            <DashboardIcon sx={{ fontSize: '2.5rem', color: theme.palette.primary.main }} /> Admin Dashboard Overview
                        </Typography>
                        <Tooltip title="Refresh Data">
                            <IconButton onClick={refreshData} color="primary" size="large">
                                <RefreshIcon sx={{ fontSize: '2rem' }} />
                            </IconButton>
                        </Tooltip>
                    </Box>

                    {/* Main Grid for Inventory Summary & Sales Chart */}
                    <Grid container spacing={4} justifyContent="center" >
                        {/* Inventory Summary Card */}
                        <Grid item xs={12} md={4}>
                            <Card
                                sx={{
                                    background: theme.palette.background.darkCard,
                                    color: theme.palette.text.white,
                                }}
                            >
                                <CardContent>
                                    <Typography variant="h5" sx={{ color: "#ffd700", mb: 2, fontWeight: "fontWeightMedium" }}>
                                        Inventory Summary
                                    </Typography>
                                    <Divider sx={{ bgcolor: 'rgba(255,255,255,0.2)', mb: 2 }} />

                                    <Typography variant="body1" sx={{ fontSize: '1.1rem', mb: 1, color: theme.palette.text.white }}>
                                        Total Product SKUs: <Box component="strong" sx={{ color: theme.palette.success.main }}>{totalProducts}</Box>
                                    </Typography>
                                    <Typography variant="body1" sx={{ fontSize: '1.1rem', mb: 1, color: theme.palette.text.white }}>
                                        Total Stock Units: <Box component="strong" sx={{ color: theme.palette.success.main }}>{totalStockQuantity}</Box>
                                    </Typography>
                                    <Typography variant="body1" sx={{ fontSize: '1.1rem', mb: 1, color: theme.palette.text.white }}>
                                        Total Inventory Value: <Box component="strong" sx={{ color: theme.palette.success.main }}>{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(totalInventoryValue)}</Box>
                                    </Typography>
                                    <Typography variant="body1" sx={{ fontSize: '1.1rem', mb: 2, color: theme.palette.text.white }}>
                                        Avg. Product Price: <Box component="strong" sx={{ color: theme.palette.success.main }}>{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(averageProductPrice)}</Box>
                                    </Typography>
                                    <Divider sx={{ bgcolor: 'rgba(255,255,255,0.2)', mb: 2 }} />

                                    <Typography variant="body1" sx={{ color: theme.palette.error.main, fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <WarningIcon sx={{ color: theme.palette.error.main }} /> Low Stock Alerts: <Box component="strong">{lowStockProductsCount}</Box>
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>

                        {/* Sales Activity Chart Card */}
                        <Grid item xs={12} md={8}>
                            <Card
                                sx={{
                                    p: 1, // Adjusted padding
                                }}
                            >
                                <CardContent>
                                    <Box sx={{ height: { xs: 280, md: 350 } }}>
                                        {weeklySales.some(sale => sale > 0) ? (
                                            <Bar data={salesChartData} options={salesChartOptions} />
                                        ) : (
                                            <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                                                <Typography variant="h6" color="text.secondary">No Sales Data Available</Typography>
                                                <Typography variant="body2" color="text.secondary">Try adding some delivered orders!</Typography>
                                            </Box>
                                        )}
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grid>
                    </Grid>

                    {/* NEW: Grid for Orders & Customers & Top Selling (forms a cohesive row) */}
                    <Grid container spacing={4} justifyContent="center" sx={{ mt: 4 }}>
                        {/* Orders Overview Card */}
                        <Grid item xs={12} md={4}>
                            <Card
                                sx={{
                                    background: theme.palette.background.lightGreen,
                                }}
                            >
                                <CardContent>
                                    <Typography variant="h5" sx={{ mb: 2, color: theme.palette.text.primary, fontWeight: "fontWeightMedium", display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <ShoppingCartIcon color="success" /> Orders Overview
                                    </Typography>
                                    <Divider className="MuiDivider-light" sx={{ mb: 2 }} />
                                    <Typography variant="body1" sx={{ fontSize: '1.1rem', mb: 1 }}>
                                        Pending Orders: <Box component="strong" sx={{ color: theme.palette.warning.main }}>{pendingOrders}</Box>
                                    </Typography>
                                    <Typography variant="body1" sx={{ color: theme.palette.info.main, fontSize: '1.1rem', mb: 1 }}> {/* Changed to info.main for shipped */}
                                        Shipped Orders: <Box component="strong">{shippedOrders}</Box>
                                    </Typography>
                                    <Typography variant="body1" sx={{ color: theme.palette.success.main, fontSize: '1.1rem' }}> {/* Changed to success.main for delivered */}
                                        Delivered Orders: <Box component="strong">{deliveredOrders}</Box>
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>

                        
                        {/* NEW: Low Stock Products Details Card (in its own row for prominence) */}
                    <Grid container spacing={4} justifyContent="center" sx={{ mt: 4 }}>
                        <Grid item xs={12} md={8}> {/* Made it wider and centered */}
                            <Card
                                sx={{
                                    background: theme.palette.background.warningRed, // Light red/pink background
                                }}
                            >
                                <CardContent>
                                    <Typography variant="h5" sx={{ mb: 2, color: theme.palette.error.main, fontWeight: "fontWeightMedium", display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <WarningIcon color="error" /> Low Stock Products
                                    </Typography>
                                    <Divider className="MuiDivider-light" sx={{ mb: 2, bgcolor: 'rgba(220,53,69,0.2)' }} /> {/* Redder divider */}
                                    {lowStockProductDetails.length > 0 ? (
                                        <List dense disablePadding>
                                            {lowStockProductDetails.map((product) => (
                                                <ListItem key={product.productId} disableGutters>
                                                    <ListItemIcon sx={{ minWidth: '30px' }}>
                                                        <InventoryIcon fontSize="small" sx={{ color: theme.palette.error.main }} />
                                                    </ListItemIcon>
                                                    <ListItemText
                                                        primary={
                                                            <Typography variant="body1" sx={{ color: theme.palette.text.primary, fontSize: '1rem' }}>
                                                                <Box component="span" sx={{ fontWeight: 'bold' }}>{product.name}</Box>
                                                            </Typography>
                                                        }
                                                        secondary={
                                                            <Typography variant="body2" sx={{ color: theme.palette.text.secondary }}>
                                                                Current Stock: <Box component="span" sx={{ fontWeight: 'bold', color: theme.palette.error.main }}>{product.stockLevel}</Box> (Reorder: {product.reorderLevel})
                                                            </Typography>
                                                        }
                                                    />
                                                </ListItem>
                                            ))}
                                        </List>
                                    ) : (
                                        <Typography variant="body1" sx={{ fontStyle: 'italic', color: theme.palette.text.secondary }}>No low stock products at the moment! Good job.</Typography>
                                    )}
                                </CardContent>
                            </Card>
                        </Grid>
                    </Grid>
                        {/* Top-Selling Products Card */}
                        <Grid item xs={12} md={4}>
                            <Card
                                sx={{
                                    background: theme.palette.background.lightOrange,
                                }}
                            >
                                <CardContent>
                                    <Typography variant="h5" sx={{ mb: 2, color: theme.palette.text.primary, fontWeight: "fontWeightMedium", display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <TrendingUpIcon sx={{ color: theme.palette.warning.dark }} /> Top-Selling Products
                                    </Typography>
                                    <Divider className="MuiDivider-light" sx={{ mb: 2 }} />
                                    {topSellingProducts.length > 0 ? (
                                        <List dense disablePadding>
                                            {topSellingProducts.map((product, index) => (
                                                <ListItem key={product.productId} disableGutters>
                                                    <ListItemIcon sx={{ minWidth: '30px' }}>
                                                        <TrendingUpIcon fontSize="small" sx={{ color: theme.palette.warning.dark }} />
                                                    </ListItemIcon>
                                                    <ListItemText
                                                        primary={
                                                            <Typography variant="body1" sx={{ color: theme.palette.text.primary, fontSize: '1rem' }}>
                                                                <Box component="span" sx={{ fontWeight: 'bold' }}>{product.name}</Box>
                                                            </Typography>
                                                        }
                                                        secondary={
                                                            <Typography variant="body2" sx={{ color: theme.palette.text.secondary }}>
                                                                Sales: <Box component="span" sx={{ fontWeight: 'bold', color: theme.palette.warning.dark }}>{product.sales}</Box>
                                                            </Typography>
                                                        }
                                                    />
                                                </ListItem>
                                            ))}
                                        </List>
                                    ) : (
                                        <Typography variant="body1" sx={{ fontStyle: 'italic', color: theme.palette.text.secondary }}>No top-selling products data available.</Typography>
                                    )}
                                </CardContent>
                            </Card>
                        </Grid>
                    </Grid>

                    

                </Box>
            </Container>
        </ThemeProvider>
    );
};

export default AdminDashboard;
