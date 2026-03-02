import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import Input from '../components/common/Input';
import Button from '../components/common/Button';

const LoginPage = ({ setView }) => {
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await login(email, password);
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed. Please try again.');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-900 animate-fade-in">
            <div className="w-full max-w-md p-8 space-y-8 bg-gray-800 rounded-2xl shadow-lg border border-gray-700">
                <div className="text-center">
                     <h1 className="text-3xl font-bold text-white tracking-tight">Dr<span className="text-purple-400">AIT</span> <span className="text-purple-400">Connect</span></h1>
                     <p className="mt-2 text-gray-400">Welcome back! Please log in.</p>
                </div>
                {error && (
                    <div className="bg-red-900/50 border border-red-500 text-red-300 px-4 py-3 rounded-lg text-sm text-center">
                        {error}
                    </div>
                )}
                <form className="space-y-6" onSubmit={handleSubmit}>
                    <Input 
                        id="email"
                        type="email"
                        placeholder="yourname@gmail.com"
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