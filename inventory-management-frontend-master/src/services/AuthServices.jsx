// src/services/AuthServices.js
import API_BASE_URL from "../config";

/**
 * Handles user login by sending credentials to the backend and storing the JWT token.
 * @param {object} credentials - Object containing username and password.
 * @returns {Promise<object>} - Resolves with user data (or a simple success indicator), rejects on failure.
 */
export const loginUser = async (credentials) => {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/authenticate`, { // Corrected endpoint to /auth/authenticate
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(credentials),
        });

        if (!response.ok) {
            const errorData = await response.json(); // Backend sends error message as JSON
            throw new Error(errorData.message || "Login failed due to invalid credentials.");
        }

        const data = await response.json();
        const jwtToken = data.jwt; // Backend now returns {"jwt": "your.token.here"}

        if (!jwtToken) {
            throw new Error("Login successful but no token received.");
        }

        // Store the JWT token and a simple user indicator (you can store roles/username too if needed)
        localStorage.setItem("token", jwtToken);
        localStorage.setItem("user", JSON.stringify({ username: credentials.username, role: "ADMIN" })); // Assuming 'admin' user gets ADMIN role

        console.log("Login successful, token stored.");
        return { success: true, username: credentials.username, role: "ADMIN" }; // Return success indicator
    } catch (error) {
        console.error("Login Error:", error);
        throw error; // Re-throw to be handled by the component
    }
};

/**
 * Retrieves the stored JWT token from local storage.
 * @returns {string | null} - The JWT token or null if not found.
 */
export const getToken = () => {
    return localStorage.getItem("token");
};

/**
 * Retrieves current user information (username, role) from local storage.
 * @returns {object | null} - The user object or null if not found.
 */
export const getCurrentUser = () => {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
};

/**
 * Clears the user's token and user data from local storage, effectively logging them out.
 */
export const logoutUser = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    console.log("User logged out, token removed.");
};

/**
 * Provides authorization headers for authenticated API requests.
 * @returns {object} - Headers object with Authorization header.
 */
export const getAuthHeaders = () => {
    const token = getToken();
    if (token) {
        return {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json" // Default content type for JSON bodies
        };
    }
    // If no token, return just the content type header or an empty object
    return {
        "Content-Type": "application/json"
    };
};