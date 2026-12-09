import API_BASE_URL from "../config";
import { getToken } from "./AuthServices"; // Make sure this import exists in each service file

const getAuthHeaders = () => ({
    "Content-Type": "application/json",
    "Authorization": `Bearer ${getToken()}`,
});

const handleResponse = async (response) => {
    if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`;
        try {
            const errorData = await response.json();
            errorMessage = errorData.message || errorData.error || `Server error: ${response.statusText}`;
        } catch (e) {
            errorMessage = `Request failed with status ${response.status}: ${response.statusText}`;
        }
        throw new Error(errorMessage);
    }
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
        return response.json();
    }
    return {};
};

export const fetchStock = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/stocks`, {
            headers: getAuthHeaders(),
        });
        return await handleResponse(response);
    } catch (error) {
        console.error("Error fetching stock:", error);
        throw error;
    }
};

// Add a new stock item
export const addStock = async (stockData) => {
    try {
        const response = await fetch(`${API_BASE_URL}/stocks`, {
            method: "POST",
            headers: getAuthHeaders(),
            body: JSON.stringify(stockData),
        });
        return await handleResponse(response);
    } catch (error) {
        console.error("Error adding stock:", error);
        throw error;
    }
};

// Updated: This function now targets the specific backend endpoint for quantity updates
export const updateStockQuantityApi = async (productId, newQuantity) => {
    try {
        const response = await fetch(`${API_BASE_URL}/stocks/product/${productId}/quantity?newQuantity=${newQuantity}`, {
            method: "PUT",
            headers: getAuthHeaders(),
            // No body needed for @RequestParam
        });
        return await handleResponse(response);
    } catch (error) {
        console.error(`Error updating stock quantity for product ${productId}:`, error);
        throw error;
    }
};

// Update reorder level
export const updateReorderLevelApi = async (productId, newReorderLevel) => {
    try {
        const response = await fetch(`${API_BASE_URL}/stocks/product/${productId}/reorder-level?newReorderLevel=${newReorderLevel}`, {
            method: "PUT",
            headers: getAuthHeaders(),
        });
        return await handleResponse(response);
    } catch (error) {
        console.error(`Error updating reorder level for product ${productId}:`, error);
        throw error;
    }
};


// If you have a general updateStock endpoint for full object, keep this (e.g. PUT /stocks/{stockId})
// export const updateStockFull = async (stockId, updatedData) => {
//     try {
//         const response = await fetch(`${API_BASE_URL}/stocks/${stockId}`, {
//             method: "PUT",
//             headers: getAuthHeaders(),
//             body: JSON.stringify(updatedData),
//         });
//         return await handleResponse(response);
//     } catch (error) {
//         console.error(`Error updating stock ${stockId}:`, error);
//         throw error;
//     }
// };


// Delete a stock item
export const deleteStock = async (stockId) => {
    try {
        const response = await fetch(`${API_BASE_URL}/stocks/${stockId}`, {
            method: "DELETE",
            headers: getAuthHeaders(),
        });
        return await handleResponse(response); // Will return {} for 204 No Content
    } catch (error) {
        console.error(`Error deleting stock ${stockId}:`, error);
        throw error;
    }
};
