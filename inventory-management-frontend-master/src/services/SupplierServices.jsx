import API_BASE_URL from "../config";
import { getToken } from "./AuthServices"; // Ensure getAuthHeaders is imported or defined here

// Helper to get authorization headers
const getAuthHeaders = () => {
    const token = getToken(); // Assuming getToken() retrieves the JWT
    if (!token) {
        // You might want to redirect to login or show an error if no token is found
        console.warn("No authentication token found. Requests might fail.");
    }
    return {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
    };
};

// Function to handle HTTP response errors
const handleResponse = async (response) => {
    if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`;
        try {
            const errorData = await response.json();
            errorMessage = errorData.message || errorData.error || `Server error: ${response.statusText}`;
        } catch (e) {
            // If response is not JSON (e.g., plain text error, 204 No Content), use generic message
            errorMessage = `Request failed with status ${response.status}: ${response.statusText}`;
        }
        throw new Error(errorMessage);
    }
    // For DELETE (204 No Content) or other successful responses without content,
    // response.json() will throw an error if no content is returned.
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
        return response.json();
    }
    return {}; // Return empty object for no content (e.g., 204 No Content)
};


// Fetch all suppliers
export const fetchSuppliers = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/suppliers`, {
            headers: getAuthHeaders(),
        });
        return await handleResponse(response);
    } catch (error) {
        console.error("Error fetching suppliers:", error);
        throw error;
    }
};

// Add a new supplier
export const addSupplier = async (supplierData) => {
    try {
        const response = await fetch(`${API_BASE_URL}/suppliers`, {
            method: "POST",
            headers: getAuthHeaders(),
            body: JSON.stringify(supplierData),
        });
        return await handleResponse(response);
    } catch (error) {
        console.error("Error adding supplier:", error);
        throw error;
    }
};

// Update existing supplier
export const updateSupplier = async (supplierId, updatedData) => { // Changed supplierID to supplierId
    try {
        const response = await fetch(`${API_BASE_URL}/suppliers/${supplierId}`, { // Changed supplierID to supplierId
            method: "PUT",
            headers: getAuthHeaders(),
            body: JSON.stringify(updatedData),
        });
        return await handleResponse(response);
    } catch (error) {
        console.error(`Error updating supplier ${supplierId}:`, error); // Changed supplierID to supplierId
        throw error;
    }
};

// Delete a supplier
export const deleteSupplier = async (supplierId) => { // Changed supplierID to supplierId
    try {
        const response = await fetch(`${API_BASE_URL}/suppliers/${supplierId}`, { // Changed supplierID to supplierId
            method: "DELETE",
            headers: getAuthHeaders(),
        });
        // handleResponse will correctly throw error if status is not 2xx
        // For 204 No Content, it will return {} (empty object) which is fine.
        return await handleResponse(response);
    } catch (error) {
        console.error(`Error deleting supplier ${supplierId}:`, error); // Changed supplierID to supplierId
        throw error;
    }
};
