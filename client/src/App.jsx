import React, { useState } from 'react';

// CORE AUTH IMPORTS
import { AuthProvider } from './context/AuthContext.js';
import { useAuth } from './hooks/useAuth.js';

// --- THE MISSING IMPORTS ---
import Sidebar from './components/layout/Sidebar.jsx';
import HomePage from './pages/HomePage.jsx';
import EventsPage from './pages/EventsPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import ConnectionsPage from './pages/ConnectionsPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
// -------------------------

// This is the main dashboard view for logged-in users
const AppDashboard = () => {
    const [activeView, setActiveView] = useState('home');

    const renderView = () => {
        switch (activeView) {
            case 'home': return <HomePage />;
            case 'events': return <EventsPage />;
            case 'profile': return <ProfilePage />;
            case 'connections': return <ConnectionsPage />;
            default: return <HomePage />;
        }
    };

    return (
        <div className="bg-gray-900 text-gray-200 font-sans flex min-h-screen">
            <Sidebar activeView={activeView} setActiveView={setActiveView} />
            <main className="flex-1 p-4 sm:p-6 lg:p-10 overflow-y-auto">
                {renderView()}
            </main>
        </div>
    );
};

// This component chooses which view to show based on auth state
const AppContent = () => {
    const { isAuthenticated } = useAuth();
    const [authView, setAuthView] = useState('login'); // 'login' or 'register'

    if (!isAuthenticated) {
        return authView === 'login' 
            ? <LoginPage setView={setAuthView} /> 
            : <RegisterPage setView={setAuthView} />;
    }

    return <AppDashboard />;
};


// The main export wraps everything in the AuthProvider
export default function App() {
    return (
        <AuthProvider>
            <AppContent />
        </AuthProvider>
    );
}

