import { Routes, Route, useNavigate } from "react-router-dom";
import AdminLayout from "./routes/AdminLayout";
import AdminDashboard from "./pages/AdminDashboard";
import AdminProducts from "./pages/AdminProducts";
import AdminOrders from "./pages/AdminOrders";
import Stocks from "./pages/Stocks";
import Suppliers from "./pages/Suppliers";
import CustomerDashboard from "./pages/CustomerDashboard";
import Login from "./pages/Login";
import SignUp from "./pages/SignUp";
import Home from "./pages/Home";
import ProtectedRoute from "./routes/ProtectedRoute";
import { useEffect, useState, useCallback } from "react";
import { CircularProgress, Box, Typography, Snackbar, Alert } from "@mui/material";

// Importing backend-connected services
import { fetchStock } from "./services/StockServices";
import { fetchProducts } from "./services/ProductServices";
import { fetchOrders } from "./services/OrderServices";
import { fetchSuppliers } from "./services/SupplierServices";
import { logoutUser, getToken } from "./services/AuthServices";

const App = () => {
    const [stockItems, setStockItems] = useState([]);
    const [allProducts, setAllProducts] = useState([]);
    const [allOrders, setAllOrders] = useState([]);
    const [allSuppliers, setAllSuppliers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "error" });
    const navigate = useNavigate();

    const handleLogout = () => {
        logoutUser();
        navigate('/login');
        setSnackbar({ open: true, message: "You have been logged out.", severity: "info" });
    };

    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const token = getToken();
            const currentPath = window.location.pathname;

            if (!token && !['/', '/login', '/signup'].includes(currentPath)) {
                console.log("No token found for protected route. Redirecting to login.");
                navigate('/login');
                setLoading(false);
                return;
            }

            if (token) {
                const [stockData, productsData, ordersData, suppliersData] = await Promise.all([
                    fetchStock(),
                    fetchProducts(),
                    fetchOrders(),
                    fetchSuppliers()
                ]);
                setStockItems(stockData);
                setAllProducts(productsData);
                setAllOrders(ordersData);
                setAllSuppliers(suppliersData);
            } else {
                setLoading(false);
                return;
            }

        } catch (err) {
            console.error("Error fetching initial data:", err);
            let errorMessage = "Failed to load dashboard data. Please try again.";

            if (err.message && (err.message.includes('401') || err.message.includes('403'))) {
                errorMessage = "Session expired or unauthorized. Please log in again.";
                handleLogout();
            }
            setError(errorMessage);
            setSnackbar({ open: true, message: errorMessage, severity: "error" });
        } finally {
            setLoading(false);
        }
    }, [navigate]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);


    const handleCloseSnackbar = (event, reason) => {
        if (reason === 'clickaway') {
            return;
        }
        setSnackbar({ ...snackbar, open: false });
    };

    // --- Inventory Summary Calculations ---
    const totalProducts = allProducts.length;

    // Calculate low stock products and get their details
    const lowStockProductDetails = stockItems.filter(item => {
        const product = allProducts.find(p => p.productId === item.productId);
        const reorderLevel = typeof item.reorderLevel === 'number' ? item.reorderLevel : 0;
        return product && item.quantity <= reorderLevel;
    }).map(item => {
        const product = allProducts.find(p => p.productId === item.productId);
        return {
            productId: item.productId,
            name: product ? product.name : `Unknown Product (ID: ${item.productId})`,
            stockLevel: item.quantity,
            reorderLevel: item.reorderLevel
        };
    });
    const lowStockProductsCount = lowStockProductDetails.length;


    const totalStockQuantity = stockItems.reduce((sum, item) => sum + item.quantity, 0);

    const totalInventoryValue = stockItems.reduce((sum, stockItem) => {
        const product = allProducts.find(p => p.productId === stockItem.productId);
        return sum + (product && typeof product.price === 'number' && typeof stockItem.quantity === 'number' ? product.price * stockItem.quantity : 0);
    }, 0);

    const averageProductPrice = allProducts.length > 0
        ? allProducts.reduce((sum, product) => sum + (typeof product.price === 'number' ? product.price : 0), 0) / allProducts.length
        : 0;

    // --- Customer Insights ---
    // You now have `allSuppliers` state. If you also have `allCustomers` state,
    // you can populate `totalCustomers` and `activeCustomers` here.
    // For now, these remain placeholders as you only provided supplier and product data.
    const totalCustomers = 0; // Placeholder until customer fetching is implemented
    const activeCustomers = 0; // Placeholder

    // --- Order Overview ---
    const pendingOrders = allOrders.filter(order => order.status === "PENDING").length;
    const shippedOrders = allOrders.filter(order => order.status === "SHIPPED").length;
    const deliveredOrders = allOrders.filter(order => order.status === "DELIVERED").length;

    // --- Weekly Sales Activity ---
    const calculateWeeklySales = (orders) => {
        const salesByDay = new Array(7).fill(0); // [Mon, Tue, Wed, Thu, Fri, Sat, Sun]
        const today = new Date();
        today.setHours(23, 59, 59, 999); // Set to end of today

        const oneWeekAgo = new Date(today);
        oneWeekAgo.setDate(today.getDate() - 6); // Go back 6 days to include today + last 6 days = 7 days
        oneWeekAgo.setHours(0, 0, 0, 0); // Set to start of that day

        orders.forEach(order => {
            // Ensure order is delivered and its orderDate is valid
            if (order.status === "DELIVERED" && order.orderDate) {
                const orderDate = new Date(order.orderDate);
                // Normalize orderDate to start of its day for consistent comparison
                orderDate.setHours(0, 0, 0, 0); 

                if (orderDate >= oneWeekAgo && orderDate <= today) {
                    const dayOfWeek = (orderDate.getDay() === 0) ? 6 : orderDate.getDay() - 1; // Adjust to Mon (0) to Sun (6)

                    // Sum sales from all order items in this order
                    if (Array.isArray(order.orderItems)) {
                        order.orderItems.forEach(item => {
                            // Use priceAtOrder if available, otherwise fall back to product.price
                            const itemPrice = typeof item.priceAtOrder === 'number' ? item.priceAtOrder : (item.product && typeof item.product.price === 'number' ? item.product.price : 0);
                            const itemQuantity = typeof item.quantity === 'number' ? item.quantity : 0;
                            
                            if (itemPrice > 0 && itemQuantity > 0) {
                                salesByDay[dayOfWeek] += itemPrice * itemQuantity;
                            }
                        });
                    }
                }
            }
        });
        return salesByDay;
    };
    const weeklySalesData = calculateWeeklySales(allOrders);

    // --- Top-Selling Products ---
    const calculateTopSellingProducts = (orders, products) => {
        const productSales = {};

        orders.forEach(order => {
            // Only consider delivered orders for top-selling
            if (order.status === "DELIVERED" && Array.isArray(order.orderItems)) {
                order.orderItems.forEach(item => {
                    if (item.product && item.product.productId && typeof item.quantity === 'number' && item.quantity > 0) {
                        const productId = item.product.productId;
                        const quantity = item.quantity;

                        if (productSales[productId]) {
                            productSales[productId] += quantity;
                        } else {
                            productSales[productId] = quantity;
                        }
                    }
                });
            }
        });

        const topProducts = Object.keys(productSales).map(productId => {
            const productDetail = products.find(p => p.productId === parseInt(productId));
            return {
                name: productDetail ? productDetail.name : `Product ID ${productId}`,
                sales: productSales[productId]
            };
        });

        // Filter out products with 0 sales and sort
        return topProducts.filter(p => p.sales > 0).sort((a, b) => b.sales - a.sales).slice(0, 5);
    };
    const topSelling = calculateTopSellingProducts(allOrders, allProducts);

    // Global loading and error UI
    if (loading) {
        return (
            <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100vh', bgcolor: '#f8f9fa' }}>
                <CircularProgress size={60} color="primary" />
                <Typography variant="h6" sx={{ mt: 3, color: 'text.secondary' }}>Loading dashboard data...</Typography>
            </Box>
        );
    }

    return (
        <>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<SignUp />} />

                {/* Protected Admin Routes */}
                <Route path="/admin" element={<ProtectedRoute><AdminLayout handleLogout={handleLogout} /></ProtectedRoute>}>
                    <Route path="dashboard" element={
                        <AdminDashboard
                            totalProducts={totalProducts}
                            lowStockProductsCount={lowStockProductsCount}
                            lowStockProductDetails={lowStockProductDetails}
                            totalStockQuantity={totalStockQuantity}
                            totalInventoryValue={totalInventoryValue}
                            averageProductPrice={averageProductPrice}
                            totalCustomers={totalCustomers}
                            activeCustomers={activeCustomers}
                            pendingOrders={pendingOrders}
                            shippedOrders={shippedOrders}
                            deliveredOrders={deliveredOrders}
                            weeklySales={weeklySalesData}
                            topSellingProducts={topSelling}
                            refreshData={fetchData}
                        />
                    }/>
                    <Route path="products" element={<AdminProducts />} />
                    <Route path="orders" element={<AdminOrders />} />
                    <Route path="stocks" element={<Stocks stockItems={stockItems} setStockItems={setStockItems} allProducts={allProducts} />} />
                    <Route path="suppliers" element={<Suppliers />} />
                </Route>

                {/* Protected Customer Route */}
                <Route path="/customer" element={<ProtectedRoute><CustomerDashboard /></ProtectedRoute>} />
            </Routes>

            {/* Global Snackbar for app-wide notifications */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </>
    );
};

export default App;
