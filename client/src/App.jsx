import React, { useState } from 'react';

import { AuthProvider } from './context/AuthContext.js';
import { useAuth } from './hooks/useAuth.js';

import Sidebar from './components/layout/Sidebar.jsx';
import HomePage from './pages/HomePage.jsx';
import EventsPage from './pages/EventsPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import ConnectionsPage from './pages/ConnectionsPage.jsx';
import ChatPage from './pages/ChatPage.jsx';
import ConfessionsPage from './pages/ConfessionsPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';

const AppDashboard = () => {
    const [activeView, setActiveView] = useState('home');

    const renderView = () => {
        switch (activeView) {
            case 'home': return <HomePage />;
            case 'events': return <EventsPage />;
            case 'profile': return <ProfilePage />;
            case 'connections': return <ConnectionsPage />;
            case 'chat': return <ChatPage />;
            case 'confessions': return <ConfessionsPage />;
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

const AppContent = () => {
    const { isAuthenticated } = useAuth();
    const [authView, setAuthView] = useState('login');

    if (!isAuthenticated) {
        return authView === 'login' 
            ? <LoginPage setView={setAuthView} /> 
            : <RegisterPage setView={setAuthView} />;
    }

    return <AppDashboard />;
};

export default function App() {
    return (
        <AuthProvider>
            <AppContent />
        </AuthProvider>
    );
}
