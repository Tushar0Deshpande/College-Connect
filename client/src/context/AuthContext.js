import React, { createContext, useState } from 'react';
import { authApi } from '../services/api.js';

export const AuthContext = createContext();

const userInfoFromStorage = localStorage.getItem('userInfo')
  ? JSON.parse(localStorage.getItem('userInfo'))
  : null;

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(userInfoFromStorage); 

    const login = async (email, password) => {
        const { data } = await authApi.login(email, password);
        localStorage.setItem('userInfo', JSON.stringify(data));
        setUser(data);
    };
    
    const register = async (name, email, password) => {
        const { data } = await authApi.register(name, email, password);
        localStorage.setItem('userInfo', JSON.stringify(data));
        setUser(data);
    };

    const logout = () => {
        localStorage.removeItem('userInfo');
        setUser(null);
    };

    const updateUserState = (newUserData) => {
        localStorage.setItem('userInfo', JSON.stringify(newUserData));
        setUser(newUserData);
    };

    return (
        <AuthContext.Provider value={{ 
            user, 
            isAuthenticated: !!user, 
            login, 
            logout, 
            register, 
            updateUserState
        }}>
            {children}
        </AuthContext.Provider>
    );
};