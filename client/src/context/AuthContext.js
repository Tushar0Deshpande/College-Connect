import React, { createContext, useState } from 'react';
// Corrected import path and object
import { MOCK_DATA } from '../services/api.js';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null); 

    const login = (userData) => {
        const loggedInUser = {
            ...MOCK_DATA.currentUser,
            name: userData.name || MOCK_DATA.currentUser.name,
            email: userData.email,
        };
        setUser(loggedInUser);
    };

    const logout = () => {
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};