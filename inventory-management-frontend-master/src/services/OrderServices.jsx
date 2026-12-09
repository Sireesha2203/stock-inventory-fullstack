// src/services/OrderServices.js
import API_BASE_URL from "../config";
import { getToken } from "./AuthServices"; // To send token with requests

// Helper to get authorization headers
const getAuthHeaders = () => ({
    "Content-Type": "application/json",
    "Authorization": `Bearer ${getToken()}`, // Send token for authenticated requests
});

// Fetch all orders
export const fetchOrders = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/orders`, {
            headers: getAuthHeaders(),
        });
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error("Error fetching orders:", error);
        throw error;
    }
};

// Fetch a single order by ID
export const fetchOrderById = async (orderId) => {
    try {
        const response = await fetch(`${API_BASE_URL}/orders/${orderId}`, {
            headers: getAuthHeaders(),
        });
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error(`Error fetching order ${orderId}:`, error);
        throw error;
    }
};

// Place a new order
export const placeOrder = async (orderData) => {
    try {
        const response = await fetch(`${API_BASE_URL}/orders`, {
            method: "POST",
            headers: getAuthHeaders(),
            body: JSON.stringify(orderData),
        });
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || "Failed to place order");
        }
        return await response.json();
    } catch (error) {
        console.error("Error placing order:", error);
        throw error;
    }
};

// Update order status
export const updateOrderStatus = async (orderId, newStatus) => {
    try {
        // Ensure newStatus is correctly passed as a query parameter
        const response = await fetch(`${API_BASE_URL}/orders/${orderId}/status?status=${newStatus}`, {
            method: "PUT",
            headers: getAuthHeaders(),
            // No body needed as status is a query parameter
        });
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || "Failed to update order status");
        }
        return await response.json();
    } catch (error) {
        console.error(`Error updating order ${orderId} status:`, error);
        throw error;
    }
};

// Cancel an order (typically a DELETE or PUT/PATCH to change status to 'Cancelled')
export const cancelOrder = async (orderId) => {
    try {
        const response = await fetch(`${API_BASE_URL}/orders/${orderId}`, {
            method: "DELETE", // Assuming DELETE for cancellation
            headers: getAuthHeaders(),
        });
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || "Failed to cancel order");
        }
        // No content on successful delete typically
        return response.status === 204 ? true : await response.json();
    } catch (error) {
        console.error(`Error canceling order ${orderId}:`, error);
        throw error;
    }
};
