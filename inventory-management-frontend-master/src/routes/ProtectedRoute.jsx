// src/routes/ProtectedRoute.js
import React from 'react';
import { Navigate } from 'react-router-dom';
import { getToken } from '../services/AuthServices'; // Import getToken

const ProtectedRoute = ({ children }) => {
    const isAuthenticated = getToken(); // Check if a token exists

    if (!isAuthenticated) {
        // If not authenticated, redirect to the login page
        return <Navigate to="/login" replace />;
    }

    // If authenticated, render the children components (the protected content)
    return children;
};

export default ProtectedRoute;
