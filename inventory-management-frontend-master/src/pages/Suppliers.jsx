import { useEffect, useState } from "react";
import { fetchSuppliers, addSupplier, updateSupplier, deleteSupplier } from "../services/SupplierServices";
import {
    Button,
    Table,
    TableHead,
    TableRow,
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
    Grid // For responsive layout of form
} from "@mui/material";
import { createTheme, ThemeProvider } from '@mui/material/styles';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import RefreshIcon from '@mui/icons-material/Refresh';
import LocalShippingIcon from '@mui/icons-material/LocalShipping'; // Icon for suppliers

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
            main: '#28a745', // A strong green for primary actions (Add, Save)
            light: '#6cda71',
            dark: '#1e7e34',
            contrastText: '#fff',
        },
        secondary: {
            main: '#dc3545', // Red for delete/danger
            light: '#e66b75',
            dark: '#bd2130',
            contrastText: '#fff',
        },
        info: {
            main: '#007bff', // Blue for edit
            light: '#66b2ff',
            dark: '#0056b3',
            contrastText: '#fff',
        },
        background: {
            default: '#f8f9fa', // Light, subtle grey for overall background
            paper: '#FFFFFF',   // Pure white for cards/papers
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
                    transition: 'background-color 0.3s ease-in-out, transform 0.2s ease-in-out',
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
                root: ({ theme }) => ({ // Use theme here
                    backgroundColor: theme.palette.primary.dark,
                    '& .MuiTableCell-root': {
                        color: 'white',
                        fontWeight: 700,
                        fontSize: '1rem',
                    },
                }),
            },
        },
        MuiTableRow: {
            styleOverrides: {
                root: ({ theme }) => ({ // Use theme here
                    '&:nth-of-type(odd)': {
                        backgroundColor: theme.palette.action.hover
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
    },
});

const Suppliers = () => {
    const [suppliers, setSuppliers] = useState([]);
    const [newSupplier, setNewSupplier] = useState({ name: "", contactInfo: "", productsSupplied: "" });
    const [openDeleteConfirm, setOpenDeleteConfirm] = useState(false);
    const [supplierIdToDelete, setSupplierIdToDelete] = useState(null);
    const [openEditModal, setOpenEditModal] = useState(false);
    // Corrected: use supplierId to match backend entity
    const [editFormData, setEditFormData] = useState({ supplierId: null, name: "", contactInfo: "", productsSupplied: "" });
    const [loading, setLoading] = useState(true);
    const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

    // Function to load suppliers
    const loadSuppliers = async () => {
        setLoading(true);
        try {
            const data = await fetchSuppliers();
            setSuppliers(data);
        } catch (error) {
            console.error("Failed to fetch suppliers:", error);
            setSnackbar({ open: true, message: error.message || "Failed to load suppliers.", severity: "error" });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadSuppliers();
    }, []);

    // Snackbar close handler
    const handleCloseSnackbar = () => {
        setSnackbar({ ...snackbar, open: false });
    };

    const handleAddSupplier = async () => {
        // Frontend validation for add
        if (
            !newSupplier.name.trim() ||
            !newSupplier.contactInfo.trim() ||
            !newSupplier.productsSupplied.trim()
          ) {
            setSnackbar({
              open: true,
              message: "All fields must be filled before adding a supplier!",
              severity: "warning",
            });
            return;
          }
           
          if (!/^[0-9]{10}$/.test(newSupplier.contactInfo)) {
            setSnackbar({
              open: true,
              message: "Contact Info must be a valid 10-digit phone number!",
              severity: "warning",
            });
            return;
          }
           
          // Check for duplicate phone number
          const isDuplicate = suppliers.some(
            (supplier) => supplier.contactInfo === newSupplier.contactInfo
          );
          if (isDuplicate) {
            setSnackbar({
              open: true,
              message: "A supplier with this phone number already exists!",
              severity: "error",
            });
            return;
          }
           
          try {
            const addedSupplier = await addSupplier(newSupplier);
            setSuppliers((prevSuppliers) => [...prevSuppliers, addedSupplier]);
            setNewSupplier({ name: "", contactInfo: "", productsSupplied: "" });
            setSnackbar({
              open: true,
              message: "Supplier added successfully!",
              severity: "success",
            });
          } catch (error) {
            console.error("Failed to add supplier:", error);
            setSnackbar({
              open: true,
              message: error.message || "Failed to add supplier. Please try again.",
              severity: "error",
            });
          }
           
    };

    const handleDeleteClick = (supplierId) => { // Use supplierId here
        setSupplierIdToDelete(supplierId);
        setOpenDeleteConfirm(true);
    };

    const handleCloseDeleteConfirm = () => {
        setOpenDeleteConfirm(false);
        setSupplierIdToDelete(null);
    };

    const confirmDelete = async () => {
        if (supplierIdToDelete) {
            try {
                await deleteSupplier(supplierIdToDelete);
                // Corrected: Use supplier.supplierId for filtering
                setSuppliers((prevSuppliers) => prevSuppliers.filter((supplier) => supplier.supplierId !== supplierIdToDelete));
                handleCloseDeleteConfirm();
                setSnackbar({ open: true, message: "Supplier deleted successfully!", severity: "success" });
            } catch (error) {
                console.error("Failed to delete supplier:", error);
                setSnackbar({ open: true, message: error.message || "Failed to delete supplier. Please try again.", severity: "error" });
            }
        }
    };

    const handleEditClick = (supplier) => {
        // Corrected: use supplier.supplierId to populate
        setEditFormData({
            supplierId: supplier.supplierId,
            name: supplier.name,
            contactInfo: supplier.contactInfo,
            productsSupplied: supplier.productsSupplied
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
        setEditFormData({ supplierId: null, name: "", contactInfo: "", productsSupplied: "" });
    };

    const handleUpdate = async () => {
        // Frontend validation for edit
        if (
            !editFormData.name.trim() ||
            !editFormData.contactInfo.trim() ||
            !editFormData.productsSupplied.trim()
          ) {
            setSnackbar({
              open: true,
              message: "All fields must be filled before updating a supplier!",
              severity: "warning",
            });
            return;
          }
           
          if (!/^[0-9]{10}$/.test(editFormData.contactInfo)) {
            setSnackbar({
              open: true,
              message: "Contact Info must be a valid 10-digit phone number!",
              severity: "warning",
            });
            return;
          }
           
          // Check for duplicate phone number (excluding current supplier)
          const isDuplicate = suppliers.some(
            (supplier) =>
              supplier.contactInfo === editFormData.contactInfo &&
              supplier.supplierId !== editFormData.supplierId
          );
          if (isDuplicate) {
            setSnackbar({
              open: true,
              message: "Another supplier with this phone number already exists!",
              severity: "error",
            });
            return;
          }
           
          try {
            const updatedSupplierData = {
              name: editFormData.name,
              contactInfo: editFormData.contactInfo,
              productsSupplied: editFormData.productsSupplied,
            };
            const updatedBackendSupplier = await updateSupplier(
              editFormData.supplierId,
              updatedSupplierData
            );
            setSuppliers((prevSuppliers) =>
              prevSuppliers.map((s) =>
                s.supplierId === updatedBackendSupplier.supplierId
                  ? updatedBackendSupplier
                  : s
              )
            );
            handleCloseEditModal();
            setSnackbar({
              open: true,
              message: "Supplier updated successfully!",
              severity: "success",
            });
          } catch (error) {
            console.error("Failed to update supplier:", error);
            setSnackbar({
              open: true,
              message:
                error.message || "Failed to update supplier. Please try again.",
              severity: "error",
            });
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
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                        <Typography variant="h4" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <LocalShippingIcon sx={{ fontSize: '2.5rem', color: theme.palette.primary.main }} /> Supplier Management
                        </Typography>
                        <IconButton onClick={loadSuppliers} disabled={loading} color="primary" size="large">
                            <RefreshIcon sx={{ fontSize: '2rem' }} />
                        </IconButton>
                    </Box>

                    {/* Add Supplier Form */}
                    <Paper sx={{ p: 3, mb: 4, bgcolor: theme.palette.background.paper }}>
                        <Typography variant="h6" gutterBottom sx={{ mb: 2, color: theme.palette.primary.dark }}>Add New Supplier</Typography>
                        <Grid container spacing={2} alignItems="center">
                            <Grid item xs={12} sm={4}>
                                <TextField
                                    label="Supplier Name"
                                    variant="outlined"
                                    fullWidth
                                    size="small"
                                    name="name"
                                    value={newSupplier.name}
                                    onChange={(e) => setNewSupplier({ ...newSupplier, name: e.target.value })}
                                />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <TextField
                                    label="Contact Info (Phone)"
                                    variant="outlined"
                                    fullWidth
                                    multiline
                                    minRows={1}
                                    maxRows={3}
                                    size="small"
                                    name="contactInfo"
                                    value={newSupplier.contactInfo}
                                    onChange={(e) => setNewSupplier({ ...newSupplier, contactInfo: e.target.value })}
                                />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <TextField
                                    label="Products Supplied (e.g., Laptops, Cables)"
                                    variant="outlined"
                                    fullWidth
                                    multiline
                                    minRows={1}
                                    maxRows={3}
                                    size="small"
                                    name="productsSupplied"
                                    value={newSupplier.productsSupplied}
                                    onChange={(e) => setNewSupplier({ ...newSupplier, productsSupplied: e.target.value })}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <Button
                                    onClick={handleAddSupplier}
                                    variant="contained"
                                    color="primary"
                                    startIcon={<AddCircleIcon />}
                                    fullWidth
                                    sx={{ py: 1.5 }}
                                >
                                    Add Supplier
                                </Button>
                            </Grid>
                        </Grid>
                    </Paper>

                    {/* Supplier List Table */}
                    <Paper sx={{ p: 3, bgcolor: theme.palette.background.paper }}>
                        <Typography variant="h6" gutterBottom sx={{ mb: 2, color: theme.palette.primary.dark }}>Supplier List</Typography>
                        {loading ? (
                            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mt: 8 }}>
                                <CircularProgress color="primary" size={50} />
                                <Typography variant="body1" sx={{ mt: 2, color: 'text.secondary' }}>Loading suppliers...</Typography>
                            </Box>
                        ) : suppliers.length === 0 ? (
                            <Typography variant="body1" align="center" sx={{ py: 3, color: 'text.secondary' }}>No suppliers found. Add a new supplier above!</Typography>
                        ) : (
                            <Table sx={{ minWidth: 650 }}>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>ID</TableCell>
                                        <TableCell>Name</TableCell>
                                        <TableCell>Contact Info</TableCell>
                                        <TableCell>Products Supplied</TableCell>
                                        <TableCell align="right">Actions</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {suppliers.map((supplier) => (
                                        <TableRow key={supplier.supplierId}> {/* Corrected: Use supplier.supplierId for key */}
                                            <TableCell>{supplier.supplierId}</TableCell> {/* Corrected: Use supplier.supplierId */}
                                            <TableCell>{supplier.name}</TableCell>
                                            <TableCell sx={{ maxWidth: '250px', overflowWrap: 'break-word' }}>{supplier.contactInfo}</TableCell> {/* Allow text wrap */}
                                            <TableCell sx={{ maxWidth: '250px', overflowWrap: 'break-word' }}>{supplier.productsSupplied}</TableCell> {/* Allow text wrap */}
                                            <TableCell align="right">
                                                <IconButton
                                                    onClick={() => handleEditClick(supplier)}
                                                    color="info"
                                                    size="small"
                                                    sx={{ mr: 1 }}
                                                >
                                                    <EditIcon />
                                                </IconButton>
                                                <IconButton
                                                    onClick={() => handleDeleteClick(supplier.supplierId)} // Corrected: Use supplier.supplierId
                                                    color="secondary"
                                                    size="small"
                                                >
                                                    <DeleteIcon />
                                                </IconButton>
                                            </TableCell>
                                        </TableRow>
                                    ))}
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
                                Are you sure you want to delete supplier ID: **{supplierIdToDelete}**? This action cannot be undone.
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

                    {/* Edit Supplier Modal */}
                    <Dialog
                        open={openEditModal}
                        onClose={handleCloseEditModal}
                        aria-labelledby="edit-dialog-title"
                        fullWidth
                        maxWidth="sm"
                        sx={{ '& .MuiPaper-root': { borderRadius: '12px' } }}
                    >
                        <DialogTitle id="edit-dialog-title" sx={{ color: theme.palette.info.main }}>Edit Supplier (ID: {editFormData.supplierId})</DialogTitle>
                        <DialogContent dividers sx={{ pt: 2 }}>
                            <TextField
                                autoFocus
                                margin="dense"
                                name="name"
                                label="Supplier Name"
                                type="text"
                                fullWidth
                                variant="outlined"
                                value={editFormData.name}
                                onChange={handleEditFormChange}
                                sx={{ mb: 2 }}
                            />
                            <TextField
                                margin="dense"
                                name="contactInfo"
                                label="Contact Info"
                                type="text"
                                fullWidth
                                multiline
                                minRows={2}
                                maxRows={5}
                                variant="outlined"
                                value={editFormData.contactInfo}
                                onChange={handleEditFormChange}
                                sx={{ mb: 2 }}
                            />
                            <TextField
                                margin="dense"
                                name="productsSupplied"
                                label="Products Supplied"
                                type="text"
                                fullWidth
                                multiline
                                minRows={2}
                                maxRows={5}
                                variant="outlined"
                                value={editFormData.productsSupplied}
                                onChange={handleEditFormChange}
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

export default Suppliers;
