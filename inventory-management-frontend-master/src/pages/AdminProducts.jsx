import { useEffect, useState } from "react";
import { fetchProducts, addProduct, updateProduct, deleteProduct } from "../services/ProductServices";
import {
    Button,
    Table,
    TableHead,
    TableRow,
    Tooltip,
    Grid,
    TableCell,
    TableBody,
    TextField,
    Container,
    Typography,
    Paper,
    Box,
    IconButton,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    Snackbar,
    Alert,
    CircularProgress,
    Chip
} from "@mui/material";
import { createTheme, ThemeProvider } from '@mui/material/styles';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import RefreshIcon from '@mui/icons-material/Refresh';
import Inventory2Icon from '@mui/icons-material/Inventory2';

// Define a custom theme for a professional and attractive look
const theme = createTheme({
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
        },
        h6: {
            fontWeight: 600,
            color: '#34495e',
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
            main: '#E53935', // Red for delete/danger
            light: '#EF5350',
            dark: '#C62828',
            contrastText: '#fff',
        },
        info: {
            main: '#1e88e5', // Blue for edit
            light: '#42a5f5',
            dark: '#1565c0',
            contrastText: '#fff',
        },
        success: {
            main: '#66BB6A', // Green for in stock / success
            light: '#81C784',
            dark: '#388E3C',
        },
        warning: {
            main: '#FFA726', // Orange for low stock / warning
            light: '#FFB74D',
            dark: '#FB8C00',
        },
        background: {
            default: '#F5F7FA',
            paper: '#FFFFFF',
        },
    },
    components: {
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: '8px',
                    textTransform: 'none',
                    fontWeight: 600,
                    padding: '10px 18px',
                    '&:hover': {
                        opacity: 0.9,
                        transform: 'translateY(-1px)',
                    },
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
        MuiPaper: {
            styleOverrides: {
                root: {
                    borderRadius: '12px',
                    boxShadow: '0 8px 20px rgba(0,0,0,0.05)',
                },
            },
        },
        MuiTableHead: {
            styleOverrides: {
                root: ({ theme }) => ({
                    backgroundColor: theme.palette.primary.dark,
                    '& .MuiTableCell-root': {
                        color: theme.palette.primary.contrastText,
                        fontWeight: 700,
                        fontSize: '1rem',
                    },
                }),
            },
        },
        MuiTableRow: {
            styleOverrides: {
                root: ({ theme }) => ({
                    '&:nth-of-type(odd)': {
                        backgroundColor: theme.palette.background.default,
                    },
                    '&:hover': {
                        backgroundColor: theme.palette.action.hover,
                    },
                }),
            },
        },
        MuiTableCell: {
            styleOverrides: {
                root: {
                    padding: '12px 16px',
                },
            },
        },
        MuiChip: {
            styleOverrides: {
                root: {
                    fontWeight: 600,
                    fontSize: '0.8rem',
                    borderRadius: '6px',
                    height: '28px',
                    padding: '4px 8px',
                },
            },
        },
    },
});

const AdminProducts = () => {
    const [products, setProducts] = useState([]);
    const [newProduct, setNewProduct] = useState({ name: "", description: "", price: "", initialStockLevel: "" });
    const [openDeleteConfirm, setOpenDeleteConfirm] = useState(false);
    const [productIdToDelete, setProductIdToDelete] = useState(null);
    const [openEditModal, setOpenEditModal] = useState(false);
    const [editFormData, setEditFormData] = useState({ productId: null, name: "", description: "", price: "" });
    const [loading, setLoading] = useState(true);
    const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

    const loadProducts = async () => {
        setLoading(true);
        try {
            const data = await fetchProducts();
            setProducts(data);
        } catch (error) {
            console.error("Failed to fetch products:", error);
            setSnackbar({ open: true, message: error.message || "Failed to load products.", severity: "error" });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadProducts();
    }, []);

    const handleCloseSnackbar = () => {
        setSnackbar({ ...snackbar, open: false });
    };

    const handleAdd = async () => {
        if (!newProduct.name.trim() || !newProduct.description.trim() || newProduct.price === "" || newProduct.initialStockLevel === "") {
            setSnackbar({ open: true, message: "All fields must be filled.", severity: "warning" });
            return;
        }
        if (isNaN(parseFloat(newProduct.price)) || parseFloat(newProduct.price) <= 0) {
            setSnackbar({ open: true, message: "Price must be a positive number.", severity: "warning" });
            return;
        }
        if (isNaN(parseInt(newProduct.initialStockLevel)) || parseInt(newProduct.initialStockLevel) < 0) {
            setSnackbar({ open: true, message: "Initial Stock Level must be a non-negative integer.", severity: "warning" });
            return;
        }

        try {
            const productToAdd = {
                ...newProduct,
                price: parseFloat(newProduct.price),
                initialStockLevel: parseInt(newProduct.initialStockLevel)
            };
            const addedProduct = await addProduct(productToAdd);
            setProducts((prevProducts) => [...prevProducts, addedProduct]);
            setNewProduct({ name: "", description: "", price: "", initialStockLevel: "" });
            setSnackbar({ open: true, message: "Product added successfully!", severity: "success" });
        } catch (error) {
            console.error("Failed to add product:", error);
            setSnackbar({ open: true, message: error.message || "Failed to add product. Please try again.", severity: "error" });
        }
    };

    const handleDeleteClick = (productId) => {
        setProductIdToDelete(productId);
        setOpenDeleteConfirm(true);
    };

    const handleCloseDeleteConfirm = () => {
        setOpenDeleteConfirm(false);
        setProductIdToDelete(null);
    };

    const confirmDelete = async () => {
        if (productIdToDelete) {
            try {
                await deleteProduct(productIdToDelete);
                setProducts((prevProducts) => prevProducts.filter((product) => product.productId !== productIdToDelete));
                handleCloseDeleteConfirm();
                setSnackbar({ open: true, message: "Product deleted successfully!", severity: "success" });
            } catch (error) {
                console.error("Failed to delete product:", error);
                // Display the specific error message from the backend (e.g., 409 Conflict message)
                setSnackbar({ open: true, message: error.message || "Failed to delete product. Please try again.", severity: "error" });
                handleCloseDeleteConfirm(); // Close the confirmation dialog even on error
            }
        }
    };

    const handleEditClick = (product) => {
        setEditFormData({
            productId: product.productId,
            name: product.name,
            description: product.description,
            price: product.price.toString()
        });
        setOpenEditModal(true);
    };

    const handleEditFormChange = (e) => {
        setEditFormData({
            ...editFormData,
            [e.target.name]: e.target.value
        });
    };

    const handleCloseEditModal = () => {
        setOpenEditModal(false);
        setEditFormData({ productId: null, name: "", description: "", price: "" });
    };

    const handleUpdate = async () => {
        if (!editFormData.name.trim() || !editFormData.description.trim() || editFormData.price === "") {
            setSnackbar({ open: true, message: "All fields must be filled before updating a product!", severity: "warning" });
            return;
        }
        if (isNaN(parseFloat(editFormData.price)) || parseFloat(editFormData.price) < 0) {
            setSnackbar({ open: true, message: "Price must be a non-negative number.", severity: "warning" });
            return;
        }

        try {
            const updatedProductData = {
                name: editFormData.name,
                description: editFormData.description,
                price: parseFloat(editFormData.price)
            };
            const updatedBackendProduct = await updateProduct(editFormData.productId, updatedProductData);
            setProducts((prevProducts) =>
                prevProducts.map((p) =>
                    p.productId === updatedBackendProduct.productId ? updatedBackendProduct : p
                )
            );
            handleCloseEditModal();
            setSnackbar({ open: true, message: "Product updated successfully!", severity: "success" });
        } catch (error) {
            console.error("Failed to update product:", error);
            setSnackbar({ open: true, message: error.message || "Failed to update product. Please try again.", severity: "error" });
        }
    };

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
                    {/* Header with Product Management Title and Refresh Button */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                        <Typography variant="h4" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Inventory2Icon sx={{ fontSize: '2.5rem', color: theme.palette.primary.main }} /> Product Management
                        </Typography>
                        <Tooltip title="Refresh Products">
                            <IconButton onClick={loadProducts} disabled={loading} color="primary" size="large">
                                <RefreshIcon sx={{ fontSize: '2rem' }} />
                            </IconButton>
                        </Tooltip>
                    </Box>

                    {/* Add Product Form */}
                    <Paper sx={{ p: 3, mb: 4, bgcolor: theme.palette.background.paper }}>
                        <Typography variant="h6" gutterBottom sx={{ mb: 2, color: theme.palette.primary.dark }}>Add New Product</Typography>
                        <Grid container spacing={2} alignItems="center">
                            <Grid item xs={12} sm={4}>
                                <TextField
                                    label="Product Name"
                                    variant="outlined"
                                    fullWidth
                                    size="small"
                                    value={newProduct.name}
                                    onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                                />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <TextField
                                    label="Description"
                                    variant="outlined"
                                    fullWidth
                                    size="small"
                                    value={newProduct.description}
                                    onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                                />
                            </Grid>
                            <Grid item xs={6} sm={2}>
                                <TextField
                                    label="Price"
                                    type="number"
                                    variant="outlined"
                                    fullWidth
                                    size="small"
                                    value={newProduct.price}
                                    onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                                    inputProps={{ min: "0", step: "0.01" }}
                                />
                            </Grid>
                            <Grid item xs={6} sm={2}>
                                <TextField
                                    label="Initial Stock"
                                    type="number"
                                    variant="outlined"
                                    fullWidth
                                    size="small"
                                    value={newProduct.initialStockLevel}
                                    onChange={(e) => setNewProduct({ ...newProduct, initialStockLevel: e.target.value })}
                                    inputProps={{ min: "0", step: "1" }}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <Button
                                    onClick={handleAdd}
                                    variant="contained"
                                    color="primary"
                                    startIcon={<AddCircleIcon />}
                                    fullWidth
                                    sx={{ py: 1.5 }}
                                >
                                    Add Product
                                </Button>
                            </Grid>
                        </Grid>
                    </Paper>

                    {/* Product Listing Table */}
                    <Paper sx={{ p: 3, bgcolor: theme.palette.background.paper }}>
                        <Typography variant="h6" gutterBottom sx={{ mb: 2, color: theme.palette.primary.dark }}>Product List</Typography>
                        {loading ? (
                            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mt: 8 }}>
                                <CircularProgress color="primary" size={50} />
                                <Typography variant="body1" sx={{ mt: 2, color: 'text.secondary' }}>Loading products...</Typography>
                            </Box>
                        ) : products.length === 0 ? (
                            <Typography variant="body1" align="center" sx={{ py: 3, color: 'text.secondary' }}>No products found. Add a new product above!</Typography>
                        ) : (
                            <Table sx={{ minWidth: 650 }}>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>ID</TableCell>
                                        <TableCell>Name</TableCell>
                                        <TableCell>Description</TableCell>
                                        <TableCell>Price</TableCell>
                                        <TableCell align="center">Stock</TableCell> {/* Align center */}
                                        <TableCell align="center">Reorder Lvl</TableCell> {/* New column for reorder level */}
                                        <TableCell align="center">Status</TableCell> {/* Align center */}
                                        <TableCell align="right">Actions</TableCell> {/* Align right */}
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {products.map((product) => {
                                        const status = getStockStatus(product.stockLevel, product.reorderLevel);
                                        return (
                                            <TableRow key={product.productId}>
                                                <TableCell>{product.productId}</TableCell>
                                                <TableCell>{product.name}</TableCell>
                                                <TableCell>{product.description}</TableCell>
                                                <TableCell>${product.price ? product.price.toFixed(2) : '0.00'}</TableCell>
                                                <TableCell align="center">{product.stockLevel}</TableCell> {/* Align center */}
                                                <TableCell align="center">{product.reorderLevel}</TableCell> {/* Display reorder level */}
                                                <TableCell align="center">
                                                    <Chip
                                                        label={status.label}
                                                        color={status.color}
                                                        size="small"
                                                    />
                                                </TableCell>
                                                <TableCell align="right"> {/* Align right */}
                                                    <Tooltip title="Edit Product">
                                                        <IconButton
                                                            onClick={() => handleEditClick(product)}
                                                            color="info"
                                                            size="small"
                                                            sx={{ mr: 1 }}
                                                        >
                                                            <EditIcon />
                                                        </IconButton>
                                                    </Tooltip>
                                                    <Tooltip title="Delete Product">
                                                        <IconButton
                                                            onClick={() => handleDeleteClick(product.productId)}
                                                            color="secondary"
                                                            size="small"
                                                        >
                                                            <DeleteIcon />
                                                        </IconButton>
                                                    </Tooltip>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        )}
                    </Paper>

                    {/* Delete Confirmation Modal */}
                    <Dialog
                        open={openDeleteConfirm}
                        onClose={handleCloseDeleteConfirm}
                        aria-labelledby="delete-dialog-title"
                        aria-describedby="delete-dialog-description"
                        sx={{ '& .MuiPaper-root': { borderRadius: '12px' } }}
                    >
                        <DialogTitle id="delete-dialog-title" sx={{ color: theme.palette.secondary.main }}>Confirm Deletion</DialogTitle>
                        <DialogContent>
                            <DialogContentText id="delete-dialog-description">
                                Are you sure you want to delete product ID: **{productIdToDelete}**? This action cannot be undone.
                                If this product is part of existing orders, it cannot be deleted to maintain data integrity.
                            </DialogContentText>
                        </DialogContent>
                        <DialogActions sx={{ p: 2 }}>
                            <Button onClick={handleCloseDeleteConfirm} color="primary" variant="outlined">
                                Cancel
                            </Button>
                            <Button onClick={confirmDelete} color="secondary" variant="contained" autoFocus>
                                Delete
                            </Button>
                        </DialogActions>
                    </Dialog>

                    {/* Edit Product Modal */}
                    <Dialog
                        open={openEditModal}
                        onClose={handleCloseEditModal}
                        aria-labelledby="edit-dialog-title"
                        fullWidth
                        maxWidth="sm"
                        sx={{ '& .MuiPaper-root': { borderRadius: '12px' } }}
                    >
                        <DialogTitle id="edit-dialog-title" sx={{ color: theme.palette.info.main }}>Edit Product (ID: {editFormData.productId})</DialogTitle>
                        <DialogContent dividers sx={{ pt: 2 }}>
                            <TextField
                                autoFocus
                                margin="dense"
                                name="name"
                                label="Product Name"
                                type="text"
                                fullWidth
                                variant="outlined"
                                value={editFormData.name}
                                onChange={handleEditFormChange}
                                sx={{ mb: 2 }}
                            />
                            <TextField
                                margin="dense"
                                name="description"
                                label="Description"
                                type="text"
                                fullWidth
                                variant="outlined"
                                value={editFormData.description}
                                onChange={handleEditFormChange}
                                multiline
                                rows={3}
                                sx={{ mb: 2 }}
                            />
                            <TextField
                                margin="dense"
                                name="price"
                                label="Price"
                                type="number"
                                fullWidth
                                variant="outlined"
                                value={editFormData.price}
                                onChange={handleEditFormChange}
                                inputProps={{ min: "0", step: "0.01" }}
                            />
                        </DialogContent>
                        <DialogActions sx={{ p: 2 }}>
                            <Button onClick={handleCloseEditModal} color="secondary" variant="outlined">
                                Cancel
                            </Button>
                            <Button onClick={handleUpdate} color="primary" variant="contained">
                                Save Changes
                            </Button>
                        </DialogActions>
                    </Dialog>

                    {/* Snackbar for Notifications */}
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
                </Box>
            </Container>
        </ThemeProvider>
    );
};

export default AdminProducts;
