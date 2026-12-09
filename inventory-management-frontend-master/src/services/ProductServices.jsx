import API_BASE_URL from "../config";
import { getToken } from "./AuthServices"; // Assuming getToken is already defined

// Helper to get authorization headers
export const getAuthHeaders = () => ({
    "Content-Type": "application/json",
    "Authorization": `Bearer ${getToken()}`, // Ensure this function exists and returns the token
});

// Function to handle HTTP response errors
const handleResponse = async (response) => {
    if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`;
        try {
            const errorData = await response.json();
            errorMessage = errorData.message || errorData.error || `Server error: ${response.statusText}`;
        } catch (e) {
            // If response is not JSON, use generic message
            errorMessage = `Request failed with status ${response.status}: ${response.statusText}`;
        }
        throw new Error(errorMessage);
    }
    // For DELETE (204 No Content) or other successful responses without content,
    // response.json() will throw an error. Check content-type.
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
        return response.json();
    }
    return {}; // Return empty object for no content (e.g., 204 No Content)
};

// Fetch all products (GET request)
export const fetchProducts = async () => {
    const headers = getAuthHeaders();
    if (!headers.Authorization) {
        console.warn("No authentication token found. Skipping product fetch.");
        throw new Error("Authentication required to fetch products.");
    }
    const response = await fetch(`${API_BASE_URL}/products`, { headers });
    return handleResponse(response);
};

// Add a new product (POST request)
export const addProduct = async (productData) => { // productData now includes initialStockLevel
    const headers = getAuthHeaders();
    if (!headers.Authorization) {
        throw new Error("Authentication required to add a product.");
    }
    const response = await fetch(`${API_BASE_URL}/products`, {
        method: "POST",
        headers: {
            ...headers,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(productData),
    });
    return handleResponse(response);
};

// Update an existing product (PUT request)
export const updateProduct = async (productId, productData) => {
    const headers = getAuthHeaders();
    if (!headers.Authorization) {
        throw new Error("Authentication required to update a product.");
    }
    const response = await fetch(`${API_BASE_URL}/products/${productId}`, {
        method: "PUT",
        headers: {
            ...headers,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(productData),
    });
    return handleResponse(response);
};

// Delete a product (DELETE request)
export const deleteProduct = async (productId) => {
    const headers = getAuthHeaders();
    if (!headers.Authorization) {
        throw new Error("Authentication required to delete a product.");
    }
    const response = await fetch(`${API_BASE_URL}/products/${productId}`, {
        method: "DELETE",
        headers,
    });
    return handleResponse(response);
};

// Fetch product by ID (GET request) - Optional for this page, but good to have
export const getProductById = async (productId) => {
    const headers = getAuthHeaders();
    if (!headers.Authorization) {
        throw new Error("Authentication required to view product details.");
    }
    const response = await fetch(`${API_BASE_URL}/products/${productId}`, { headers });
    return handleResponse(response);
};

// Update product quantity (PATCH request) - Optional for this page
export const updateProductQuantity = async (productId, quantityChange) => {
    const headers = getAuthHeaders();
    if (!headers.Authorization) {
        throw new Error("Authentication required to update product quantity.");
    }
    const response = await fetch(`${API_BASE_URL}/products/${productId}/quantity`, {
        method: 'PATCH',
        headers: {
            ...headers,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ quantityChange }) // Ensure key matches backend DTO
    });
    return handleResponse(response);
};
