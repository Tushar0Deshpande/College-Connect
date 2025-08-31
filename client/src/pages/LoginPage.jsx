import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth'; // We will create this hook
import Input from '../components/common/Input'; // We will create this component
import Button from '../components/common/Button'; // We will create this component

const LoginPage = ({ setView }) => {
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        // In a real app, you'd validate credentials against a backend
        console.log("Logging in with:", { email, password });
        login({ email }); // Simulate login
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-900 animate-fade-in">
            <div className="w-full max-w-md p-8 space-y-8 bg-gray-800 rounded-2xl shadow-lg border border-gray-700">
                <div className="text-center">
                     <h1 className="text-3xl font-bold text-white">College<span className="text-purple-400">Connect</span></h1>
                     <p className="mt-2 text-gray-400">Welcome back! Please log in.</p>
                </div>
                <form className="space-y-6" onSubmit={handleSubmit}>
                    <Input 
                        id="email"
                        type="email"
                        placeholder="your.email@university.edu"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                    <Input 
                        id="password"
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    <Button type="submit" fullWidth>
                        Log In
                    </Button>
                </form>
                <p className="text-center text-sm text-gray-400">
                    Don't have an account?{' '}
                    <a href="#" onClick={() => setView('register')} className="font-medium text-purple-400 hover:text-purple-500">
                        Sign up
                    </a>
                </p>
            </div>
        </div>
    );
};

export default LoginPage;